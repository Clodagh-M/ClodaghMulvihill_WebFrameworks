// app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { HttpHeaders, HttpClientModule } from '@angular/common/http';

import { HomeList } from './home-list/home-list';

@NgModule({
  imports: [
    BrowserModule,
    HttpClientModule,
    HomeList
  ],
  providers: []
})
export class AppModule { }