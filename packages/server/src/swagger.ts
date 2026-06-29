import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.1.0',
    info: {
      title: 'OmniEnterprise API',
      version: '1.0.0',
      description: 'Enterprise Business Management Platform API',
      contact: {
        name: 'OmniEnterprise Support',
        email: 'support@omnienterprise.com',
      },
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Development server' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Products', description: 'Product management' },
      { name: 'Sales', description: 'POS & Sales' },
      { name: 'Customers', description: 'Customer management' },
      { name: 'Inventory', description: 'Stock management' },
      { name: 'Reports', description: 'Analytics & Reports' },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);