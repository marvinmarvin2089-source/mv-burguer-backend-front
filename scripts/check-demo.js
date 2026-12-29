/* global process */
import { loadEnv } from 'vite';
import { validateDemo } from './demo-env.js';

validateDemo(loadEnv('production', process.cwd(), 'VITE_'));
