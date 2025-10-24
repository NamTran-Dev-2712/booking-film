import z from 'zod';

const phoneRegex = /^(\+?84|0)(3|5|7|8|9)\d{8}$/;

export const CheckoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên hợp lệ'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(v => !v || v.length === 0 || phoneRegex.test(v), {
      message: 'Số điện thoại không hợp lệ',
    }),
  email: z.string().trim().email('Email không hợp lệ'),
  confirmAge: z.boolean().refine(v => v, { message: 'Bạn phải xác nhận độ tuổi' }),
  acceptTerms: z.boolean().refine(v => v, { message: 'Bạn phải đồng ý điều khoản' }),
});

export type Checkout = z.infer<typeof CheckoutSchema>;
