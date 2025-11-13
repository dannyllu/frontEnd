export const environment = {
  production: false,
  apiUrl: 'https://staging.tudominio.com/api',
  appName: 'Sistema de Facturación - Staging',
  version: '1.0.0',
  features: {
    auth: true,
    invoices: true,
    customers: true,
    products: true,
    providers: true,
    users: true,
    reports: false // En staging podríamos deshabilitar reports
  },
  security: {
    tokenKey: 'auth_token_staging',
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
  debug: true
};
