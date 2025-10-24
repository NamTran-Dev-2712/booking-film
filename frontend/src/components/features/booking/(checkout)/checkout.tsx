import { useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckoutSchema, type Checkout } from '../../../../common/libs/zod/checkout.schema';
import { useBookingStore } from '../../../../stores/booking/booking.store';
import { useAuthStore } from '../../../../stores/auth.store';
import '/src/styles/checkout.css';
import StepsHeader from './step.header';
import StepCustomerInfo from './step-infor-custom';
import StepPayment from './step-payment';

export default function CheckoutPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const totalPrice = useBookingStore(s => s.totalPrice);
  const hasItem = useBookingStore(s => s.ticketBooking.length > 0 || s.snackBooking.length > 0);
  const user = useAuthStore(s => s.user);

  const methods = useForm<Checkout>({
    resolver: zodResolver(CheckoutSchema),
    defaultValues: {
      fullName: user?.full_name,
      phone: user?.phone ?? undefined,
      email: user?.email,
      confirmAge: false,
      acceptTerms: false,
    },
  });

  const canNextFromStep1 = methods.formState.isValid && hasItem && totalPrice > 0;
  console.log({ canNextFromStep1 });

  const goNext = () => setActiveIndex(i => Math.min(i + 1, 1));
  const goPrev = () => setActiveIndex(i => Math.max(i - 1, 0));

  const headerItems = useMemo(() => ['THÔNG TIN KHÁCH HÀNG', 'THANH TOÁN'], []);

  return (
    <FormProvider {...methods}>
      <div className="w-full mx-auto max-w-7xl md:px-6 py-8 text-white">
        <h1 className="text-3xl md:text-5xl font-title uppercase tracking-widest mb-8">
          Trang thanh toán
        </h1>

        <div className="relative mb-10 my-steps">
          <div className="my-steps__line" />
          <StepsHeader labels={headerItems} activeIndex={activeIndex} onChange={setActiveIndex} />
        </div>

        <div className="flex">
          {/* LEFT — steps */}
          <div className="space-y-6">
            {activeIndex === 0 && <StepCustomerInfo onNext={goNext} canNext={canNextFromStep1} />}
            {activeIndex === 1 && <StepPayment onPrev={goPrev} />}
          </div>
        </div>
      </div>
    </FormProvider>
  );
}
