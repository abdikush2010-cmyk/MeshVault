'use client';
import { createContext, useContext } from 'react';
import { translate } from './translations';
const Locale=createContext('ru');
export function LocaleProvider({locale,children}){return <Locale.Provider value={locale}>{children}</Locale.Provider>;}
export function useLocale(){const locale=useContext(Locale);return {locale,t:text=>translate(locale,text)};}

