export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export type BatchSort =
  | "price_asc"
  | "price_desc"
  | "harvest_asc"
  | "harvest_desc"
  | "newest";

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface Batch {
  _id: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
}

export interface ApiSuccessResponse<TData> {
  success: true;
  message: string;
  data: TData;
  meta?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error?: {
    details?: unknown;
  };
}

export interface BatchListQuery {
  search?: string;
  category?: CropCategory | "";
  district?: string;
  sort?: BatchSort;
  page?: number;
  limit?: number;
}

export interface BatchListQueryMeta {
  search: string;
  category: string;
  district: string;
  sort: BatchSort | string;
  page: number;
  limit: number;
}

export interface BatchListResponse {
  success: true;
  message: string;
  data: {
    batches: Batch[];
  };
  total: number;
  page: number;
  totalPages: number;
  query: BatchListQueryMeta;
}

export interface BatchDetailsResponse {
  success: true;
  message: string;
  data: {
    batch: Batch;
  };
}

export interface CropListResponse {
  success: true;
  message: string;
  data: {
    crops: Crop[];
  };
}

export interface CreateOrderPayload {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
}

export interface Order {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
  paymentStatus: "unpaid" | "paid" | "refund_pending";
  tranId: string;
  createdAt: string;
}

export interface CreateOrderResponse {
  success: true;
  message: string;
  data: {
    order: Order;
    tranId: string;
    gatewayUrl?: string;
    GatewayPageURL?: string;
    sessionKey?: string;
  };
}

export interface MyOrdersResponse {
  success: true;
  message: string;
  data: {
    orders: Order[];
  };
}

export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";

export interface PaymentRecord {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  cardType?: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
}

export interface MyPaymentsResponse {
  success: true;
  message: string;
  data: {
    payments: PaymentRecord[];
  };
}

export interface AiAssistantResponse {
  success: true;
  message: string;
  data: {
    reply: string;
    context?: {
      batchesConsidered?: number;
      model?: string;
    };
  };
}
