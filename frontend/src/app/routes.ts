import { Routes } from '@angular/router';

import { needsLogin, needsShop } from './core/guards';
import { CatalogPage } from './pages/catalog.page';

export const routes: Routes = [
  { path: '', component: CatalogPage },
  { path: 'products/:id', loadComponent: () => import('./pages/product.page').then((m) => m.ProductPage) },
  { path: 'shops/:id', loadComponent: () => import('./pages/shop.page').then((m) => m.ShopPage) },
  { path: 'login', title: 'Log in', loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage) },
  {
    path: 'register',
    title: 'Create an account',
    loadComponent: () => import('./pages/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'saved',
    title: 'Saved',
    canActivate: [needsLogin],
    loadComponent: () => import('./pages/saved.page').then((m) => m.SavedPage),
  },
  {
    path: 'sell',
    title: 'Open a shop',
    canActivate: [needsLogin],
    loadComponent: () => import('./pages/open-shop.page').then((m) => m.OpenShopPage),
  },
  {
    path: 'my-shop',
    title: 'My shop',
    canActivate: [needsShop],
    children: [
      { path: '', loadComponent: () => import('./pages/my-shop.page').then((m) => m.MyShopPage) },
      { path: 'new', loadComponent: () => import('./pages/product-form.page').then((m) => m.ProductFormPage) },
      { path: 'edit/:id', loadComponent: () => import('./pages/product-form.page').then((m) => m.ProductFormPage) },
    ],
  },
  { path: '**', title: 'Not found', loadComponent: () => import('./pages/missing.page').then((m) => m.MissingPage) },
];
