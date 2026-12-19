const express = require('express');
const router = express.Router();
const { catchErrors } = require('../middlewares/errorHandler');

const dashboardController = require('../controllers/dashboardController');
const clientController = require('../controllers/clientController');
const invoiceController = require('../controllers/invoiceController');
const quoteController = require('../controllers/quoteController');
const paymentController = require('../controllers/paymentController');
const productController = require('../controllers/productController');
const expenseController = require('../controllers/expenseController');
const taxController = require('../controllers/taxController');
const paymentModeController = require('../controllers/paymentModeController');
const settingController = require('../controllers/settingController');

// Dashboard routes
router.get('/dashboard/summary', catchErrors(dashboardController.getDashboardSummary));
router.get('/:entity/summary', catchErrors(dashboardController.getEntitySummary));

// Client routes
router.get('/client/list', catchErrors(clientController.list));
router.get('/client/listAll', catchErrors(clientController.listAll));
router.get('/client/read/:id', catchErrors(clientController.read));
router.post('/client/create', catchErrors(clientController.create));
router.patch('/client/update/:id', catchErrors(clientController.update));
router.delete('/client/delete/:id', catchErrors(clientController.delete));

// Invoice routes
router.get('/invoice/list', catchErrors(invoiceController.list));
router.get('/invoice/listAll', catchErrors(invoiceController.listAll));
router.get('/invoice/read/:id', catchErrors(invoiceController.read));
router.post('/invoice/create', catchErrors(invoiceController.create));
router.patch('/invoice/update/:id', catchErrors(invoiceController.update));
router.delete('/invoice/delete/:id', catchErrors(invoiceController.delete));
router.post('/invoice/mail', catchErrors(invoiceController.mail));

// Quote routes
router.get('/quote/list', catchErrors(quoteController.list));
router.get('/quote/listAll', catchErrors(quoteController.listAll));
router.get('/quote/read/:id', catchErrors(quoteController.read));
router.post('/quote/create', catchErrors(quoteController.create));
router.patch('/quote/update/:id', catchErrors(quoteController.update));
router.delete('/quote/delete/:id', catchErrors(quoteController.delete));
router.get('/quote/convert/:id', catchErrors(quoteController.convert));

// Payment routes
router.get('/payment/list', catchErrors(paymentController.list));
router.get('/payment/listAll', catchErrors(paymentController.listAll));
router.post('/payment/create', catchErrors(paymentController.create));
router.delete('/payment/delete/:id', catchErrors(paymentController.delete));

// Products & Services routes
router.get('/product/list', catchErrors(productController.list));
router.post('/product/create', catchErrors(productController.create));
router.patch('/product/update/:id', catchErrors(productController.update));
router.delete('/product/delete/:id', catchErrors(productController.delete));

// Expenses routes
router.get('/expense/list', catchErrors(expenseController.list));
router.post('/expense/create', catchErrors(expenseController.create));
router.delete('/expense/delete/:id', catchErrors(expenseController.delete));

// Taxes routes
router.get('/tax/list', catchErrors(taxController.list));
router.post('/tax/create', catchErrors(taxController.create));
router.delete('/tax/delete/:id', catchErrors(taxController.delete));

// Payment Modes routes
router.get('/payment-mode/list', catchErrors(paymentModeController.list));
router.post('/payment-mode/create', catchErrors(paymentModeController.create));
router.delete('/payment-mode/delete/:id', catchErrors(paymentModeController.delete));

// Settings routes
router.get('/setting/listAll', catchErrors(settingController.listAll));
router.get('/setting/readBySettingKey/:settingKey', catchErrors(settingController.readBySettingKey));
router.patch('/setting/updateManySetting', catchErrors(settingController.updateManySetting));
router.patch('/setting/updateBySettingKey/:settingKey', catchErrors(settingController.updateBySettingKey));

module.exports = router;

