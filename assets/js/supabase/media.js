/* Media helpers: file validation, client-side image optimisation (WebP), and
 * Supabase Storage upload/remove. Replacement uploads happen before old files
 * are removed by the admin code, so a failed upload does not erase the old
 * public file. */
(function () {
  var MAX_BYTES = 15 * 1024 * 1024; // matches the Storage bucket limit
  var SIGNED_URL_SECONDS = 3600;
  var IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  var BUCKET_TYPES = {
    profile: IMAGE_TYPES,
    projects: IMAGE_TYPES,
    articles: IMAGE_TYPES,
    certificates: IMAGE_TYPES.concat(['application/pdf']),
    resumes: ['application/pdf']
  };
  var EXTENSIONS = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'application/pdf': ['.pdf']
  };

  function uid() {
    return (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID()
      : Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function safeName(name) {
    var base = String(name || 'file').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-');
    if (base.length > 90) base = base.slice(-90);
    return base || 'file';
  }

  function extensionOf(name) {
    var match = String(name || '').toLowerCase().match(/\.[a-z0-9]+$/);
    return match ? match[0] : '';
  }

  function bytes(file, start, end) {
    if (file.arrayBuffer) return file.slice(start, end).arrayBuffer();
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error('invalid-file')); };
      reader.readAsArrayBuffer(file.slice(start, end));
    });
  }

  async function signatureType(file) {
    var buffer = await bytes(file, 0, 12);
    var data = new Uint8Array(buffer);
    if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
    if (data.length >= 8 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) return 'image/png';
    if (data.length >= 12 && data[0] === 0x52 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x46
      && data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50) return 'image/webp';
    if (data.length >= 5 && data[0] === 0x25 && data[1] === 0x50 && data[2] === 0x44 && data[3] === 0x46 && data[4] === 0x2d) return 'application/pdf';
    return '';
  }

  async function validateFile(bucket, file) {
    if (!file) throw new Error('missing-arguments');
    if (!file.size) throw new Error('empty-file');
    if (file.size > MAX_BYTES) throw new Error('file-too-large');
    var allowed = BUCKET_TYPES[bucket] || [];
    var extension = extensionOf(file.name);
    var declared = file.type || '';
    if (declared && allowed.indexOf(declared) === -1) throw new Error('invalid-file-type');
    if (!declared) throw new Error('invalid-file-type');
    var extensions = EXTENSIONS[declared] || [];
    if (extensions.indexOf(extension) === -1) throw new Error('invalid-file-type');

    /* Check the actual bytes as well as MIME/extension. This rejects a renamed
     * executable or an invalid PDF instead of trusting the file extension. */
    var actual = await signatureType(file);
    if (actual !== declared) throw new Error(declared === 'application/pdf' ? 'invalid-pdf' : 'invalid-file-type');
    return declared;
  }

  /* Resize to maxDim on the longest side and encode as WebP. Decoding the
   * image here is an additional content check for browser-supplied images. */
  function optimizeImage(file, maxDim, quality) {
    maxDim = maxDim || 2000;
    quality = typeof quality === 'number' ? quality : 0.94;

    return new Promise(function (resolve, reject) {
      if (!file || file.type.indexOf('image/') !== 0) {
        reject(new Error('not-image'));
        return;
      }

      function draw(bitmap) {
        try {
          var scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
          var w = Math.max(1, Math.round(bitmap.width * scale));
          var h = Math.max(1, Math.round(bitmap.height * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          /* Keep transparency when a source PNG/WebP contains it. */
          var ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('invalid-image');
          ctx.drawImage(bitmap, 0, 0, w, h);
          canvas.toBlob(function (blob) {
            if (blob) resolve(blob);
            else reject(new Error('webp-failed'));
          }, 'image/webp', quality);
        } catch (err) {
          reject(err);
        }
      }

      if (window.createImageBitmap) {
        window.createImageBitmap(file, { imageOrientation: 'from-image' }).then(draw).catch(function () {
          window.createImageBitmap(file).then(draw).catch(function () { decodeWithImage(); });
        });
      } else {
        decodeWithImage();
      }

      function decodeWithImage() {
        var objectUrl = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          URL.revokeObjectURL(objectUrl);
          draw(img);
        };
        img.onerror = function () {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('invalid-image'));
        };
        img.src = objectUrl;
      }
    });
  }

  /* Storage buckets are private. A signed URL is a temporary, capability URL
   * for the admin preview; the database keeps the object path as its durable
   * reference. Public readers request a fresh signed URL only for published
   * rows allowed by the Storage policies. */
  async function signedUrl(bucket, path) {
    var client = window.portfolioSupabase;
    if (!client || !client.storage || !bucket || !path) return '';
    try {
      var result = await client.storage.from(bucket).createSignedUrl(path, SIGNED_URL_SECONDS);
      if (result.error || !result.data || !result.data.signedUrl) return '';
      return result.data.signedUrl;
    } catch (err) {
      console.warn('Could not create a signed media URL.', err);
      return '';
    }
  }

  async function put(client, bucket, path, payload, contentType) {
    var { error } = await client.storage.from(bucket).upload(path, payload, {
      contentType: contentType,
      upsert: false
    });
    if (error) throw error;
    return signedUrl(bucket, path);
  }

  /* Hydrate a row's display URL from its durable Storage path. Existing
   * external URLs are left untouched when there is no Storage path. If a
   * signed URL cannot be created, the previous value is retained so a
   * temporary network failure does not erase an otherwise valid preview. */
  async function hydrate(rows, bucket, mappings) {
    if (!Array.isArray(rows)) return rows || [];
    return Promise.all(rows.map(async function (row) {
      var pending = [];
      (mappings || []).forEach(function (mapping) {
        if (row && row[mapping[0]]) {
          pending.push(signedUrl(bucket, row[mapping[0]]).then(function (url) {
            if (url && row) row[mapping[1]] = url;
          }));
        }
      });
      await Promise.all(pending);
      return row;
    }));
  }

  /* Upload a file (optionally optimised) into a bucket folder. When
   * retainOriginal is true, both the source and the WebP copy are stored and
   * their paths are returned for cleanup/replacement in the profiles table. */
  async function uploadFile(options) {
    var client = window.portfolioSupabase;
    if (!client) throw new Error('supabase-not-configured');
    options = options || {};
    var bucket = options.bucket;
    var folder = options.folder || '';
    var file = options.file;
    if (!bucket || !file) throw new Error('missing-arguments');
    var contentType = await validateFile(bucket, file);

    var id = uid();
    var originalName = safeName(file.name);
    var payload = file;
    var name = originalName;
    if (options.optimize && file.type.indexOf('image/') === 0) {
      payload = await optimizeImage(file, options.maxDim, options.quality);
      contentType = 'image/webp';
      name = originalName.replace(/\.[^.]+$/, '') + '.webp';
    }

    var path = folder ? folder + '/' + id + '-' + name : id + '-' + name;
    var originalPath = '';
    var originalUrl = '';
    if (options.retainOriginal && payload !== file) {
      originalPath = folder ? folder + '/originals/' + id + '-' + originalName : 'originals/' + id + '-' + originalName;
      originalUrl = await put(client, bucket, originalPath, file, file.type);
      try {
        var optimizedUrl = await put(client, bucket, path, payload, contentType);
        return {
          path: path, url: optimizedUrl,
          originalPath: originalPath, originalUrl: originalUrl,
          contentType: contentType, size: payload.size
        };
      } catch (err) {
        await removeFile(bucket, originalPath);
        throw err;
      }
    }

    var url = await put(client, bucket, path, payload, contentType);
    return { path: path, url: url, originalPath: '', originalUrl: '', contentType: contentType, size: payload.size };
  }

  /* Remove a previously uploaded object. Cleanup is best-effort and never
   * hides the original database error from the caller. */
  async function removeFile(bucket, path) {
    var client = window.portfolioSupabase;
    if (!client || !bucket || !path) return true;
    try {
      var { error } = await client.storage.from(bucket).remove([path]);
      if (error) {
        console.warn('Could not remove Storage file:', bucket, path, error);
        return false;
      }
      return true;
    } catch (err) {
      /* Cleanup is best-effort. In particular, a network failure while
       * removing an old object must not turn a successful DB save into a
       * rollback that deletes the newly referenced object. */
      console.warn('Could not remove Storage file:', bucket, path, err);
      return false;
    }
  }

  window.portfolioMedia = {
    MAX_BYTES: MAX_BYTES,
    BUCKET_TYPES: BUCKET_TYPES,
    uid: uid,
    safeName: safeName,
    validateFile: validateFile,
    optimizeImage: optimizeImage,
    signedUrl: signedUrl,
    hydrate: hydrate,
    uploadFile: uploadFile,
    removeFile: removeFile
  };
})();
