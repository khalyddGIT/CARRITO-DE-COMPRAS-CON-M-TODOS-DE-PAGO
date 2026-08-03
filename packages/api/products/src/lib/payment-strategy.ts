export interface PaymentResult {
  success: boolean;
  transaction_id: string;
  orderId: string;
  amount: number;
  status: 'PENDIENTE' | 'PAGADO' | 'RECHAZADO' | 'CANCELADO';
  message: string;
  gateway: string;
}

export abstract class MetodoPagoStrategy {
  abstract procesarPago(orderId: string, amount: number, paymentDetails?: any): Promise<PaymentResult>;
}

export class PagoTarjetaSimuladoStrategy extends MetodoPagoStrategy {
  async procesarPago(orderId: string, amount: number): Promise<PaymentResult> {
    if (amount <= 0) {
      return {
        success: false,
        transaction_id: `TX-REJ-${Date.now()}`,
        orderId,
        amount,
        status: 'RECHAZADO',
        message: 'El monto del pedido debe ser mayor a cero.',
        gateway: 'PagoTarjetaSimulado',
      };
    }

    const txId = `TX-CARD-SIM-${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      success: true,
      transaction_id: txId,
      orderId,
      amount,
      status: 'PAGADO',
      message: 'Pago simulado con Tarjeta procesado exitosamente.',
      gateway: 'PagoTarjetaSimulado',
    };
  }
}

export class PagoYapeSimuladoStrategy extends MetodoPagoStrategy {
  async procesarPago(orderId: string, amount: number): Promise<PaymentResult> {
    if (amount <= 0) {
      return {
        success: false,
        transaction_id: `TX-YAPE-REJ-${Date.now()}`,
        orderId,
        amount,
        status: 'RECHAZADO',
        message: 'El monto del pedido debe ser mayor a cero para Yape.',
        gateway: 'PagoYapeSimulado',
      };
    }

    const txId = `YAPE-TX-${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      success: true,
      transaction_id: txId,
      orderId,
      amount,
      status: 'PAGADO',
      message: 'Pago simulado por Yape registrado correctamente.',
      gateway: 'PagoYapeSimulado',
    };
  }
}

export class PaymentContext {
  private strategy: MetodoPagoStrategy;

  constructor(strategy: MetodoPagoStrategy) {
    this.strategy = strategy;
  }

  public setStrategy(strategy: MetodoPagoStrategy) {
    this.strategy = strategy;
  }

  public async ejecutarPago(orderId: string, amount: number, paymentDetails?: any): Promise<PaymentResult> {
    return this.strategy.procesarPago(orderId, amount, paymentDetails);
  }
}
