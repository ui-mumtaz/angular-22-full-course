/** Video "UI State vs. Business State in Angular": the domain types used by the demo. */
export interface Customer {
  id: string;
  name: string;
  email: string;
  status: 'ACTIVE' | 'BLOCKED';
}

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: 'PENDING' | 'APPROVED';
}

export interface User {
  id: string;
  name: string;
  roles: string[];
}
