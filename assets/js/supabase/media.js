/* Media helpers: safe file names, client-side image optimisation (WebP) and
 * Supabase Storage upload/remove. Files are always uploaded as new objects;
 * replacing a file uploads the new one first and only then removes the old one
 * from Storage, so a failed upload never loses the previous file. */
(function () {
  var MAX_BYTES = 15 * 1024 * 1024; // matches the Storage bucket limit

  function uid() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function safeName(name) {
    var base = (name || 'file').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-');
    if (base.length > 90) base = base.slice(-90);
    return base || 'file';
  }

  /* Resize to maxDim on the longest side and encode as WebP. */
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
          var ctx = canvas.getContext('2d', { alpha: false });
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
        createImageBitmap(file, { imageOrientation: 'from-image' }).then(draw).catch(function () {
          createImageBitmap(file).then(draw).catch(function () { decodeWithImage(); });
        });
      } else {
        decodeWithImage();
      }

      function decodeWithImage() {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          URL.revokeObjectURL(url);
          draw(img);
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error('invalid-image'));
        };
        img.src = url;
      }
    });
  }

  /* Upload a file (optionally optimised) into a bucket folder.
   * Returns { path, url }. */
  async function uploadFile(options) {
    var client = window.portfolioSupabase;
    if (!client) throw new Error('supabase-not-configured');

    var bucket = options.bucket;
    var folder = options.folder || '';
    var file = options.file;
    if (!bucket || !file) throw new Error('missing-arguments');
    if (file.size > MAX_BYTES) throw new Error('file-too-large');

    var payload = file;
    var contentType = file.type || 'application/octet-stream';
    var name = safeName(file.name);

    if (options.optimize && file.type.indexOf('image/') === 0) {
      payload = await optimizeImage(file, options.maxDim, options.quality);
      contentType = 'image/webp';
      name = name.replace(/\.[^.]+$/, '') + '.webp';
    }

    var path = folder ? folder + '/' + uid() + '-' + name : uid() + '-' + name;
    var { error } = await client.storage.from(bucket).upload(path, payload, {
      contentType: contentType,
      upsert: false
    });
    if (error) throw error;

    var { data } = client.storage.from(bucket).getPublicUrl(path);
    return { path: path, url: data.publicUrl };
  }

  /* Remove a previously uploaded object. Failures are logged, not thrown. */
  async function removeFile(bucket, path) {
    var client = window.portfolioSupabase;
    if (!client || !bucket || !path) return;
    var { error } = await client.storage.from(bucket).remove([path]);
    if (error) console.warn('Could not remove Storage file:', bucket, path, error);
  }

  window.portfolioMedia = {
    MAX_BYTES: MAX_BYTES,
    uid: uid,
    safeName: safeName,
    optimizeImage: optimizeImage,
    uploadFile: uploadFile,
    removeFile: removeFile
  };
})();
