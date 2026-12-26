'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

function extFromMime(mimeType) {
  switch (mimeType) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    default:
      return '.bin';
  }
}

function getLocalUploadRoot() {
  if (process.env.VERCEL === '1') {
    return '/tmp/indofriendly-uploads';
  }
  return path.resolve(env.storage.uploadDir || 'uploads');
}

function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

class StorageService {
  buildStoredName(mimeType) {
    return `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${extFromMime(mimeType)}`;
  }

  async save({ buffer, mimeType }) {
    const storedName = this.buildStoredName(mimeType);

    if (isSupabaseConfigured()) {
      const baseUrl = process.env.SUPABASE_URL.replace(/\/+$/, '');
      const bucket = env.storage.supabaseBucket;
      const uploadUrl = `${baseUrl}/storage/v1/object/${bucket}/${storedName}`;

      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': mimeType,
          'x-upsert': 'true',
        },
        body: buffer,
      });

      if (!res.ok) {
        throw new ApiError(502, `Storage upload failed with status ${res.status}`);
      }

      return {
        stored_name: storedName,
        storage_path: `${bucket}/${storedName}`,
        public_url: `${baseUrl}/storage/v1/object/public/${bucket}/${storedName}`,
      };
    }

    const dir = getLocalUploadRoot();
    fs.mkdirSync(dir, { recursive: true });
    const targetPath = path.join(dir, storedName);
    fs.writeFileSync(targetPath, buffer);

    return {
      stored_name: storedName,
      storage_path: targetPath,
      public_url: `/uploads/${storedName}`,
    };
  }

  async remove({ storagePath, storedName }) {
    if (isSupabaseConfigured()) {
      const baseUrl = process.env.SUPABASE_URL.replace(/\/+$/, '');
      const bucket = env.storage.supabaseBucket;
      const deleteUrl = `${baseUrl}/storage/v1/object/${bucket}/${storedName}`;
      await fetch(deleteUrl, {
        method: 'DELETE',
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
      }).catch(() => {});
      return;
    }

    if (storagePath && fs.existsSync(storagePath)) {
      fs.unlinkSync(storagePath);
    }
  }
}

module.exports = new StorageService();
