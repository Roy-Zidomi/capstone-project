/**
 * SkillRad Configuration
 * Centralized API URL management for development and production
 */

// Detect environment based on hostname
const isProduction = window.location.hostname !== 'localhost'
    && window.location.hostname !== '127.0.0.1';

// API Base URL Configuration
// In production, replace this with your Railway backend URL
const CONFIG = {
    // Development: local backend
    // Production: Railway backend URL
    API_BASE: isProduction
        ? 'https://capstone-a25-cs172-production.up.railway.app/api'
        : 'http://localhost:3000/api',

    // App info
    APP_NAME: 'SkillRad',
    VERSION: '1.0.0'
};

// Freeze config to prevent accidental modifications
Object.freeze(CONFIG);

// Export for ES Modules
export default CONFIG;

// Also make available globally for non-module scripts
window.SKILLRAD_CONFIG = CONFIG;
