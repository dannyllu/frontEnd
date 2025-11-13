export const environment = {
  production: true,
  apiUrl: 'https://tudominio.com/api', // Cambiar por tu URL de producción
  appName: 'Sistema de Facturación',
  version: '1.0.0',
  features: {
    auth: true,
    invoices: true,
    customers: true,
    products: true,
    providers: true,
    users: true,
    reports: true
  },
  security: {
    tokenKey: 'auth_token',
    tokenExpiration: 86400
  },
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [5, 10, 20, 50]
  },
  ui: {
    theme: 'lara-light-blue',
    language: 'es',
    dateFormat: 'dd/MM/yyyy',
    currency: 'USD',
    decimalSeparator: '.',
    thousandSeparator: ','
  },
  mockData: false,
  debug: false
};
