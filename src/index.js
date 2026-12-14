import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import ToDo from './pages/ToDo.vue'
import Modals from './pages/Modals.vue'
import Important from './pages/Important.vue'
import Messages from './pages/Messages.vue'
import ArtGallery from './pages/ArtGallery.vue'
import './style.scss'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/todo' },
    { path: '/todo', name: 'ToDo', component: ToDo },
    { path: '/modals', name: 'Modals', component: Modals },
    { path: '/important', name: 'Important', component: Important },
    { path: '/messages', name: 'Messages', component: Messages },
    { path: '/kunst', name: 'Kunstigalerii', component: ArtGallery },
  ],
})

createApp(App).use(router).mount('#app')

