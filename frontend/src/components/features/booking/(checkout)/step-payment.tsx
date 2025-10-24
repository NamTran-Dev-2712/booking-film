import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import type { InforQrcodeResponse } from '../../../../services/payment/dto/get-payment.response';
import { formatVND } from '../../../../common/helpers/convert.price';
import { Field } from '../../../ui/label/payment.label';
import { useOrderRealtime } from '../../../../hooks/use-order-realtime';
import { useBookingStore } from '../../../../stores/booking/booking.store';
import { paymentService } from '../../../../services/payment/payment.service';
import { transactionService } from '../../../../services/transaction/transaction.service';
import { TransactionStatus } from '../../../../common/constants/transaction.constant';
import { useNavigate } from 'react-router-dom';

type Props = { onPrev: () => void };

const StepPayment: React.FC<Props> = ({ onPrev }) => {
  const [qr, setQr] = useState<InforQrcodeResponse | null>(null);
  const navigate = useNavigate();

  const orderCode = useBookingStore(s => s.orderCode);
  const enabled = !!orderCode;
  const proceededRef = useRef(false);

  const verifyAndProceed = useCallback(async () => {
    if (proceededRef.current) return;
    if (!orderCode) return;

    const res = await transactionService.getTransactionStatus(orderCode);
    if (res.success && res.data?.status === TransactionStatus.SUCCESS) {
      proceededRef.current = true;
      navigate(`/account/history/${orderCode}`);
    } else {
      alert('Thanh toán khoất lý');
    }
  }, [orderCode]);

  const handleOk = useCallback(
    (ok: boolean) => {
      if (ok) verifyAndProceed();
    },
    [verifyAndProceed]
  );

  useOrderRealtime(orderCode ?? '', handleOk, { enabled });
  // Fetch QR
  useEffect(() => {
    if (!orderCode) {
      setQr(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const r = await paymentService.getQrByOrderCode(orderCode);
        if (!cancelled) setQr(r.success ? (r.data ?? null) : null);
      } catch (e) {
        if (!cancelled) setQr(null);
        console.error('Lỗi khi lấy QR:', e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderCode]);

  // Countdown (giây còn lại)
  const initialLeft = useMemo(() => {
    if (!qr?.expiresAt) return 0;

    const expiresTime = new Date(qr.expiresAt).getTime();
    const now = Date.now();

    const diffInSeconds = Math.max(0, Math.floor((expiresTime - now) / 1000));
    return diffInSeconds;
  }, [qr?.expiresAt]);
  const [left, setLeft] = useState<number>(initialLeft);
  useEffect(() => setLeft(initialLeft), [initialLeft]);
  useEffect(() => {
    if (!left) return;
    const id = setInterval(() => setLeft(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [left]);

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const isExpired = left <= 0;

  // Download QR
  const downloadQr = async () => {
    if (!qr?.qrUrl) return;
    const r = await fetch(qr?.qrUrl, { credentials: 'omit' });
    const b = await r.blob();
    const url = URL.createObjectURL(b);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-payment-${orderCode}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Fallback: chưa có order
  if (!orderCode) {
    return (
      <section className="rounded-2xl p-6 border border-yellow-500/30 bg-yellow-500/10">
        <h3 className="text-lg font-semibold text-yellow-200 mb-2">Chưa có đơn hàng</h3>
        <p className="text-yellow-100/90">Vui lòng quay lại bước trước để tạo đơn hàng mới.</p>
        <div className="mt-3">
          <Button label="Quay lại" onClick={onPrev} className="bg-slate-600 border-none" />
        </div>
      </section>
    );
  }

  // Fallback: đang tải QR
  if (!qr) {
    return (
      <section className="rounded-2xl p-6 border border-white/15 bg-black/20">
        <h3 className="text-lg font-semibold text-slate-100 mb-2">
          Đang chờ thông tin thanh toán…
        </h3>
        <p className="text-slate-300">
          Mã đơn hàng: <span className="font-mono">{orderCode}</span>
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl p-2 md:p-6 border border-white/15 bg-gradient-to-r from-indigo-600/20 via-blue-600/20 to-cyan-600/20">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">Thông Tin Thanh Toán</h3>
        <div
          className={`px-3 py-1 rounded-full font-mono text-sm ${isExpired ? 'bg-slate-600/40 text-slate-200' : 'bg-red-600/20 text-red-300'}`}
        >
          {isExpired ? 'Hết hạn' : `${mm}:${ss}`}
        </div>
      </div>

      {/* 2 cột */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* LEFT: QR */}
        <div className="w-full flex-col rounded-xl border justify-center border-white/10 p-4 bg-black/30">
          <h4 className="w-full flex text-slate-100 justify-center font-medium my-3">
            {isExpired ? 'Mã QR đã hết hạn' : 'Quét Mã QR Để Thanh Toán'}
          </h4>
          <div
            className={`w-fit mx-auto flex items-center border border-white/50 justify-center rounded p-3 ${isExpired ? 'opacity-50' : ''}`}
          >
            <img
              src={qr.qrUrl}
              alt="QR VietQR"
              className="w-[260px] h-[260px] object-contain"
              loading="lazy"
            />
          </div>
          <p className="w-full flex justify-center text-slate-400 text-sm mt-3">
            Sử dụng ứng dụng ngân hàng của bạn để quét mã QR này.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button
              label="Tải về QR"
              onClick={downloadQr}
              className="bg-red-500 border-none hover:bg-red-400"
              disabled={isExpired}
            />
          </div>
        </div>

        {/* RIGHT: Info */}
        <div className="rounded-xl border border-white/10 p-4 bg-black/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-red-600/30 flex items-center justify-center text-red-300 font-bold">
              {(qr.bankAccount?.accountName ?? '??').substring(0, 2)}
            </div>
            <div>
              <div className="text-slate-100 font-semibold">{qr.bankAccount?.bankCode ?? ''}</div>
              <div className="text-slate-400 text-sm">Chuyển Khoản Ngân Hàng</div>
            </div>
          </div>

          <Field label="Chủ Tài Khoản" value={qr.bankAccount?.accountName ?? ''} />
          <Field label="Số Tài Khoản" value={qr.bankAccount?.accountNumber ?? ''} />
          <Field label="Số Tiền" value={formatVND(qr.amount ?? 0)} />
          <Field label="Nội Dung Chuyển Khoản" value={qr.transferContent ?? ''} mono />

          <div className="mt-4 flex items-center justify-between">
            <div className="text-slate-300">
              <div className="text-sm">Tổng Tiền</div>
              <div className="text-2xl font-semibold text-red-300">{formatVND(qr.amount ?? 0)}</div>
            </div>
            <div className="text-right text-xs text-slate-400">
              Nhập đúng <span className="font-mono text-slate-200">{qr.transferContent ?? ''}</span>{' '}
              trong nội dung chuyển khoản để hệ thống tự xác nhận.
            </div>
          </div>

          {isExpired && (
            <div className="mt-5 rounded-lg bg-black/40 p-3 text-amber-300 text-sm">
              Mã QR đã hết hạn. Vui lòng tạo lại mã thanh toán hoặc quay lại bước trước.
            </div>
          )}
        </div>
      </div>

      {/* Footer actions (optional) */}
      <div className="mt-6 flex justify-between">
        <Button
          label="Quay lại"
          onClick={onPrev}
          className="bg-slate-700 border-none hover:bg-slate-600"
        />
        <Button
          label="Tôi đã thanh toán"
          onClick={verifyAndProceed}
          className="bg-emerald-600 border-none hover:bg-emerald-500"
        />
      </div>
    </section>
  );
};

export default StepPayment;
