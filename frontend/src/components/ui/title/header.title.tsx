interface HeaderTitleProps {
  title: string;
}

const HeaderTitle = ({ title }: HeaderTitleProps) => {
  return (
    <div className="w-full max-w-7xl bg-gradient-to-r from-indigo-100 to-purple-100 p-4 my-5 rounded flex items-center gap-2 justify-start shadow-md">
      <span className="text-2xl font-title text-[#464545] whitespace-nowrap">{title}</span>
    </div>
  );
};

export default HeaderTitle;
