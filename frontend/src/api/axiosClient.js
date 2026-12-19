// Local demo data adapter replacing remote backend API calls.
// All CRUD operations persist directly in browser localStorage via demoStore.
import { demoStore } from '../services/demoStore';

const resolve = (fn) => {
  try {
    const res = fn();
    if (res && res.success === false) {
      return Promise.reject(new Error(res.message || 'Operation failed'));
    }
    return Promise.resolve(res);
  } catch (err) {
    return Promise.reject(err);
  }
};

export const request = {
  // Consolidated Dashboard & Reports Summaries
  dashboardSummary: () => resolve(() => demoStore.dashboardSummary()),
  reportsSummary: () => resolve(() => demoStore.reportsSummary()),
  summary: ({ entity }) => resolve(() => demoStore.summary(entity)),

  // Generic CRUD
  list: ({ entity, options = {} }) => resolve(() => demoStore.list(entity, options)),
  listAll: ({ entity }) => resolve(() => demoStore.listAll(entity)),
  read: ({ entity, id }) => resolve(() => demoStore.read(entity, id)),
  create: ({ entity, jsonData }) => resolve(() => demoStore.create(entity, jsonData)),
  update: ({ entity, id, jsonData }) => resolve(() => demoStore.update(entity, id, jsonData)),
  delete: ({ entity, id }) => resolve(() => demoStore.delete(entity, id)),

  // Domain Workflows
  convert: ({ id }) => resolve(() => demoStore.convertQuote(id)),
  convertLead: ({ id }) => resolve(() => demoStore.convertLead(id)),
  adjustStock: (payload) => resolve(() => demoStore.adjustStock(payload)),
  mail: ({ entity, jsonData }) => resolve(() => demoStore.mail(entity, jsonData)),

  // Settings & Demo Profile (No auth required)
  listSettings: () => resolve(() => demoStore.listSettings()),
  updateSettings: (settingsObj) => resolve(() => demoStore.updateSettings(settingsObj)),
  getProfile: () => resolve(() => demoStore.getProfile()),
  updateProfile: (profileData) => resolve(() => demoStore.updateProfile(profileData)),

  // Demo Data Management
  resetDemo: () => resolve(() => demoStore.reset()),
  exportDemo: () => demoStore.exportData(),
};

export default request;
