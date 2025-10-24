import TransactionManagement from '../../../components/features/manager/transactions/transaction.management';
import QuickTransactionStatistics from '../../../components/features/manager/transactions/transaction.quick-statistic';

const TransactionPage = () => {
  return (
    <div className="flex flex-col gap-5">
      {/* title */}
      <div>
        <h1 className="text-2xl font-bold">Transaction Management</h1>
        <span className="text-sm text-gray-500">Manage your transactions here</span>
      </div>

      <QuickTransactionStatistics />

      <TransactionManagement />
    </div>
  );
};

export default TransactionPage;
