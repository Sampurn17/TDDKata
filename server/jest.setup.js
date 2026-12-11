// Jest setup file - set safe defaults for environment variables if not already set
process.env.ADMIN_SECRET ||= 'test-admin-secret';
process.env.JWT_SECRET ||= 'test-jwt-secret-key-32-chars-min';
