import { z } from 'zod'

const deliveryMethods = ['standard', 'express', 'overnight'] as const
const paymentMethods = ['card', 'paypal', 'cod'] as const

export const checkoutSchema = z
  .object({
    name: z.string().min(2, 'Name is required'),
    address: z.string().min(5, 'Address is required'),
    email: z.email({ message: 'Enter a valid email' }),
    deliveryMethod: z.enum(deliveryMethods),
    paymentMethod: z.enum(paymentMethods),
    cardName: z.string().optional(),
    cardNumber: z.string().optional(),
    cardExpiry: z.string().optional(),
    cardCvv: z.string().optional(),
    paypalEmail: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'card') {
      if (!data.cardName?.trim()) {
        ctx.addIssue({
          path: ['cardName'],
          code: 'custom',
          message: 'Cardholder name is required',
        })
      }

      const normalizedNumber = (data.cardNumber ?? '').replace(/\s+/g, '')
      if (!/^\d{16}$/.test(normalizedNumber)) {
        ctx.addIssue({
          path: ['cardNumber'],
          code: 'custom',
          message: 'Card number must be 16 digits',
        })
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry ?? '')) {
        ctx.addIssue({
          path: ['cardExpiry'],
          code: 'custom',
          message: 'Expiry must be in MM/YY format',
        })
      }

      if (!/^\d{3,4}$/.test(data.cardCvv ?? '')) {
        ctx.addIssue({
          path: ['cardCvv'],
          code: 'custom',
          message: 'CVV must be 3 or 4 digits',
        })
      }
    }

    if (data.paymentMethod === 'paypal') {
      const trimmedEmail = data.paypalEmail?.trim() ?? ''
      if (!trimmedEmail) {
        ctx.addIssue({
          path: ['paypalEmail'],
          code: 'custom',
          message: 'PayPal email is required',
        })
      } else if (!z.email().safeParse(trimmedEmail).success) {
        ctx.addIssue({
          path: ['paypalEmail'],
          code: 'custom',
          message: 'Enter a valid PayPal email',
        })
      }
    }
  })

export type CheckoutSchema = typeof checkoutSchema
export type CheckoutFormValues = z.infer<typeof checkoutSchema>
export const DELIVERY_METHODS = deliveryMethods
export const PAYMENT_METHODS = paymentMethods
