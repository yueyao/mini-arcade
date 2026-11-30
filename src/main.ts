import './styles.css';
import { createInitialState } from './core/game-state';
import { mountApp } from './ui/app-view';

const root = document.querySelector<HTMLDivElement>('#app');
if (root === null) {
  throw new Error('缺少 #app 挂载点');
}

mountApp(root, createInitialState());
