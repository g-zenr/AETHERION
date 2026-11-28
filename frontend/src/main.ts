import App from './App.svelte';
import { mount } from 'svelte';
import './style.css';

const target = document.getElementById('app');
if (!target) throw new Error('Missing #app root');
mount(App, { target });
