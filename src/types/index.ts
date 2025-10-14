export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: number;
  customerId: number;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  vin?: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
}

export interface Service {
  id: number;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface Order {
  id: number;
  customerId: number;
  vehicleId: number;
  status: OrderStatus;
  scheduledDate?: string;
  completionDate?: string;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  vehicle?: Vehicle;
  services?: OrderService[];
}

export interface OrderService {
  id: number;
  orderId: number;
  serviceId: number;
  quantity: number;
  price: number;
  createdAt: string;
  service?: Service;
}

export interface CreateCustomerData {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface UpdateCustomerData extends Partial<CreateCustomerData> {}

export interface CreateVehicleData {
  customerId: number;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  vin?: string;
  color?: string;
}

export interface UpdateVehicleData extends Partial<Omit<CreateVehicleData, 'customerId'>> {}

export interface CreateServiceData {
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
}

export interface UpdateServiceData extends Partial<CreateServiceData> {}

export interface CreateOrderData {
  customerId: number;
  vehicleId: number;
  scheduledDate?: string;
  notes?: string;
  services: {
    serviceId: number;
    quantity: number;
  }[];
}

export interface UpdateOrderData {
  status?: OrderStatus;
  scheduledDate?: string;
  completionDate?: string;
  notes?: string;
}