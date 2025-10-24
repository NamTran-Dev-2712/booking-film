import TransactionDetailPage from '../../../components/features/manager/transactions/detail/detail-transaction';

const DetailTransactionPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Transaction Detail Management</h1>
      </div>

      <TransactionDetailPage />
    </div>
  );
};

export default DetailTransactionPage;
