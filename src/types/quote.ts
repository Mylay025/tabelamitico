import { ProductItem } from '../data/products.ts';

export interface QuoteItem {
  product: ProductItem;
  quantity: number;
}

export interface CustomerFormData {
  fullName: string;
  phone: string;
  cpf: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  cep: string;
  city: string;
  state: string;
}

export const INITIAL_CUSTOMER_FORM: CustomerFormData = {
  fullName: '',
  phone: '',
  cpf: '',
  address: '',
  number: '',
  complement: '',
  neighborhood: '',
  cep: '',
  city: '',
  state: '',
};
