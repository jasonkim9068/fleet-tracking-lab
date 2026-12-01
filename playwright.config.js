import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'tests',testMatch:'**/*.spec.js',use:{baseURL:'http://127.0.0.1:5191',trace:'retain-on-failure'},webServer:{command:'npm run preview -- --host 127.0.0.1 --port 5191 --strictPort',url:'http://127.0.0.1:5191',reuseExistingServer:false}});
