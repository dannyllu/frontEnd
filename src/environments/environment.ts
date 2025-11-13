export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  appName: 'Sistema de Facturación - Desarrollo',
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
    tokenExpiration: 86400 // 24 horas en segundos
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
  mockData: false, // Cambiar a true para usar datos de prueba sin backend
  debug: true
};
