import StoryIntroduce from '../../components/features/public/introduce/story.introduce';
import OurLocationIntroduce from '../../components/features/public/introduce/our-location.introduce';
import WhyChooseIntroduce from '../../components/features/public/introduce/why-choose.introduce';
import CustomerSayIntroduce from '../../components/features/public/introduce/customer-say.introduce';

const IntroducePage = () => {
  return (
    <div className="w-full flex flex-col items-center justify-center gap-8 text-white py-4">
      <StoryIntroduce />
      <OurLocationIntroduce />
      <WhyChooseIntroduce />
      <div className="w-full hidden md:block">
        <CustomerSayIntroduce />
      </div>
    </div>
  );
};

export default IntroducePage;
