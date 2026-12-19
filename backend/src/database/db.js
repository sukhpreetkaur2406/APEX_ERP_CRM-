const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const {
  initialSettings,
  initialPaymentModes,
  initialTaxes,
  initialClients,
  initialProducts,
  initialInvoices,
  initialQuotes,
  initialPayments,
  initialExpenses,
  getDefaultAdmin,
} = require('./seedData');

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const BUNDLED_DATA_DIR = path.resolve(__dirname, '../../data');
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, 'db.json');
const DATA_DIR = IS_SERVERLESS ? '/tmp' : BUNDLED_DATA_DIR;
const DB_FILE = IS_SERVERLESS ? path.join('/tmp', 'apex-db.json') : BUNDLED_DB_FILE;

class LocalDB {
  constructor() {
    this.data = {
      admins: [],
      settings: [],
      clients: [],
      products: [],
      invoices: [],
      quotes: [],
      payments: [],
      expenses: [],
      taxes: [],
      paymentModes: [],
    };
    this.mode = 'embedded'; // 'mongodb' or 'embedded'
    this.ready = this.init();
  }

  async init() {
    // Ensure directory exists
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        console.log('📦 Loaded existing persistent database from', DB_FILE);
      } catch (err) {
        console.error('⚠️ Could not parse existing db.json, creating fresh store');
        await this.seed();
      }
    } else if (IS_SERVERLESS && fs.existsSync(BUNDLED_DB_FILE)) {
      try {
        const raw = fs.readFileSync(BUNDLED_DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        this.save();
        console.log('📦 Initialized writable serverless database from bundled seed:', BUNDLED_DB_FILE);
      } catch (err) {
        console.error('⚠️ Could not parse bundled db.json, seeding fresh store');
        await this.seed();
      }
    } else {
      await this.seed();
    }

    // Attempt optional MongoDB connection if specified in environment
    if (process.env.DATABASE && process.env.ENABLE_MONGODB === 'true') {
      try {
        await mongoose.connect(process.env.DATABASE, {
          serverSelectionTimeoutMS: 2000,
        });
        this.mode = 'mongodb';
        console.log('✅ Connected to MongoDB cluster successfully!');
      } catch (err) {
        console.log('ℹ️ MongoDB connection not available. Operating seamlessly with high-speed embedded database.');
        this.mode = 'embedded';
      }
    } else {
      console.log('🚀 Running with Zero-Config high-performance local persistent database.');
    }
  }

  async seed() {
    console.log('🌱 Seeding fresh initial ERP & CRM dataset...');
    const admin = await getDefaultAdmin();
    this.data = {
      admins: [admin],
      settings: [...initialSettings],
      clients: [...initialClients],
      products: [...initialProducts],
      invoices: [...initialInvoices],
      quotes: [...initialQuotes],
      payments: [...initialPayments],
      expenses: [...initialExpenses],
      taxes: [...initialTaxes],
      paymentModes: [...initialPaymentModes],
    };
    this.save();
    console.log('✨ Database successfully initialized with demo clients, invoices, quotes, products and admin!');
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing to db.json:', err);
    }
  }

  collection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }

    const self = this;
    const items = this.data[name];

    return {
      find: async (filter = {}) => {
        let results = [...items];
        Object.keys(filter).forEach((key) => {
          if (filter[key] !== undefined && filter[key] !== '') {
            results = results.filter((item) => {
              if (item[key] === undefined) return false;
              if (typeof item[key] === 'string') {
                return item[key].toLowerCase() === String(filter[key]).toLowerCase();
              }
              return item[key] == filter[key];
            });
          }
        });
        return results;
      },

      findOne: async (filter = {}) => {
        return (
          items.find((item) => {
            return Object.keys(filter).every((k) => item[k] === filter[k]);
          }) || null
        );
      },

      findById: async (id) => {
        return items.find((item) => item.id === id || item._id === id) || null;
      },

      create: async (doc) => {
        const id = doc.id || doc._id || `${name.slice(0, 3)}-${Date.now()}`;
        const newDoc = {
          ...doc,
          id,
          _id: id,
          createdAt: doc.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        items.unshift(newDoc);
        self.save();
        return newDoc;
      },

      findByIdAndUpdate: async (id, updates) => {
        const index = items.findIndex((item) => item.id === id || item._id === id);
        if (index === -1) return null;
        items[index] = {
          ...items[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        self.save();
        return items[index];
      },

      findByIdAndDelete: async (id) => {
        const index = items.findIndex((item) => item.id === id || item._id === id);
        if (index === -1) return null;
        const removed = items.splice(index, 1)[0];
        self.save();
        return removed;
      },

      count: async (filter = {}) => {
        let results = [...items];
        Object.keys(filter).forEach((key) => {
          if (filter[key] !== undefined) {
            results = results.filter((item) => item[key] === filter[key]);
          }
        });
        return results.length;
      },

      all: async () => {
        return [...items];
      },
    };
  }
}

const dbInstance = new LocalDB();

module.exports = dbInstance;

