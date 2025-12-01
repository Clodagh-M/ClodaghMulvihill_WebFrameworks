// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { HomeList } from './app/home-list/home-list'
import { provideHttpClient } from '@angular/common/http';

bootstrapApplication(HomeList, {
  providers: [
    provideHttpClient()
  ]
});