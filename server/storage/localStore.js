import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDataDir } from '../config/env.js';

const writeQueues = new Map();

function generateObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function matchesQuery(doc, query = {}) {
  for (const [key, cond] of Object.entries(query)) {
    if (key === '$or' && Array.isArray(cond)) {
      if (!cond.some((sub) => matchesQuery(doc, sub))) return false;
      continue;
    }

    const val = doc[key];
    if (cond && typeof cond === 'object' && !(cond instanceof Date) && !Array.isArray(cond)) {
      if ('$gte' in cond || '$lte' in cond || '$gt' in cond || '$lt' in cond || '$in' in cond) {
        const comparable = val instanceof Date ? val.getTime() : Date.parse(val) && typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val) ? Date.parse(val) : val;
        if ('$gte' in cond) {
          const bound = cond.$gte instanceof Date ? cond.$gte.getTime() : cond.$gte;
          if (comparable < bound) return false;
        }
        if ('$lte' in cond) {
          const bound = cond.$lte instanceof Date ? cond.$lte.getTime() : cond.$lte;
          if (comparable > bound) return false;
        }
        if ('$gt' in cond) {
          const bound = cond.$gt instanceof Date ? cond.$gt.getTime() : cond.$gt;
          if (comparable <= bound) return false;
        }
        if ('$lt' in cond) {
          const bound = cond.$lt instanceof Date ? cond.$lt.getTime() : cond.$lt;
          if (comparable >= bound) return false;
        }
        if ('$in' in cond && Array.isArray(cond.$in)) {
          if (!cond.$in.includes(val)) return false;
        }
        continue;
      }
      if ('$regex' in cond) {
        const flags = cond.$options || '';
        const regex = new RegExp(cond.$regex, flags);
        if (!regex.test(String(val ?? ''))) return false;
        continue;
      }
    }

    if (String(val ?? '') !== String(cond ?? '')) {
      return false;
    }
  }
  return true;
}

class LocalCollection {
  constructor(name, baseDir) {
    this.name = name;
    this.filePath = path.join(baseDir, `${name}.json`);
    this._ensureFile();
  }

  _ensureFile() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, '[]', 'utf8');
    }
  }

  _readAll() {
    this._ensureFile();
    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _writeAll(records) {
    this._ensureFile();
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(records, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  _enqueue(fn) {
    const prev = writeQueues.get(this.filePath) || Promise.resolve();
    const next = prev.then(fn, fn);
    writeQueues.set(this.filePath, next);
    return next;
  }

  async find(query = {}, options = {}) {
    const all = this._readAll();
    let results = all.filter((doc) => matchesQuery(doc, query));

    if (options.sort && typeof options.sort === 'object') {
      const [[field, dir]] = Object.entries(options.sort);
      const direction = dir === 1 || dir === 'asc' ? 1 : -1;
      results.sort((a, b) => {
        const av = a[field];
        const bv = b[field];
        if (av === bv) return 0;
        if (av === undefined || av === null) return 1;
        if (bv === undefined || bv === null) return -1;
        if (typeof av === 'number' && typeof bv === 'number') {
          return (av - bv) * direction;
        }
        return String(av).localeCompare(String(bv)) * direction;
      });
    }

    if (options.limit && Number(options.limit) > 0) {
      results = results.slice(0, Number(options.limit));
    }

    return clone(results);
  }

  async findOne(query = {}) {
    const all = this._readAll();
    const found = all.find((doc) => matchesQuery(doc, query));
    return found ? clone(found) : null;
  }

  async findById(id) {
    return this.findOne({ _id: String(id) });
  }

  async create(data) {
    return this._enqueue(() => {
      const all = this._readAll();
      const now = new Date().toISOString();
      const doc = {
        ...clone(data),
        _id: data._id ? String(data._id) : generateObjectId(),
        createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : now,
      };
      if (doc.date instanceof Date || (doc.date && typeof doc.date === 'string')) {
        doc.date = new Date(doc.date).toISOString();
      }
      if (doc.nextRunDate) {
        doc.nextRunDate = new Date(doc.nextRunDate).toISOString();
      }
      if (doc.targetDate) {
        doc.targetDate = new Date(doc.targetDate).toISOString();
      }
      all.push(doc);
      this._writeAll(all);
      return clone(doc);
    });
  }

  async insertMany(items) {
    return this._enqueue(() => {
      const all = this._readAll();
      const now = new Date().toISOString();
      const inserted = items.map((data) => {
        const doc = {
          ...clone(data),
          _id: data._id ? String(data._id) : generateObjectId(),
          createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : now,
        };
        if (doc.date) doc.date = new Date(doc.date).toISOString();
        if (doc.nextRunDate) doc.nextRunDate = new Date(doc.nextRunDate).toISOString();
        if (doc.targetDate) doc.targetDate = new Date(doc.targetDate).toISOString();
        all.push(doc);
        return doc;
      });
      this._writeAll(all);
      return clone(inserted);
    });
  }

  async updateOne(query, updates) {
    return this._enqueue(() => {
      const all = this._readAll();
      const idx = all.findIndex((doc) => matchesQuery(doc, query));
      if (idx === -1) return null;
      const merged = { ...all[idx], ...clone(updates) };
      if (merged.date) merged.date = new Date(merged.date).toISOString();
      if (merged.nextRunDate) merged.nextRunDate = new Date(merged.nextRunDate).toISOString();
      if (merged.targetDate) merged.targetDate = new Date(merged.targetDate).toISOString();
      all[idx] = merged;
      this._writeAll(all);
      return clone(merged);
    });
  }

  async deleteOne(query) {
    return this._enqueue(() => {
      const all = this._readAll();
      const idx = all.findIndex((doc) => matchesQuery(doc, query));
      if (idx === -1) return null;
      const [removed] = all.splice(idx, 1);
      this._writeAll(all);
      return clone(removed);
    });
  }

  async deleteMany(query) {
    return this._enqueue(() => {
      const all = this._readAll();
      const kept = all.filter((doc) => !matchesQuery(doc, query));
      const deletedCount = all.length - kept.length;
      this._writeAll(kept);
      return { deletedCount };
    });
  }
}

const collectionsCache = new Map();

export function getLocalCollection(name, customDir = null) {
  const dir = customDir || getDataDir();
  const key = `${dir}::${name}`;
  if (!collectionsCache.has(key)) {
    collectionsCache.set(key, new LocalCollection(name, dir));
  }
  return collectionsCache.get(key);
}

export function clearLocalCollectionsCache() {
  collectionsCache.clear();
}
