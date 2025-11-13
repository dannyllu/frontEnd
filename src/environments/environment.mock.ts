export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api', // URL ficticia
  appName: 'Sistema de Facturación - Mock',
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
    tokenKey: 'auth_token_mock',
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
  mockData: true, // Activa el modo mock
  debug: true
};
