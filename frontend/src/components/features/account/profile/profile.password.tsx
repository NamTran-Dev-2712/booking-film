import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { useState } from 'react';
import ChangePasswordDialog from '../../../ui/dialog/change-password.dialog';
import { useTranslation } from 'react-i18next';

const ProfilePassword = () => {
  const [visible, setVisible] = useState(false);
  const { t } = useTranslation('profile');

  const tips: string[] = t('security.hints', { returnObjects: true }) as unknown as string[];

  return (
    <div className="w-full md:px-4 py-10">
      <Card
        className="
          w-full mx-auto rounded-3xl overflow-hidden
          border border-white/10
          bg-white/90 dark:bg-slate-900/55
          backdrop-blur-xl shadow-[0_28px_80px_-24px_rgba(0,0,0,0.65)]
        "
      >
        {/* Header */}
        <div
          className="
            relative -mx-6 -mt-6 px-6 py-6 md:px-8 md:py-8
            border-b border-white/10
            bg-gradient-to-r from-violet-500/20 via-fuchsia-500/15 to-cyan-500/20
            dark:from-violet-500/12 dark:via-fuchsia-500/10 dark:to-cyan-500/12
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                h-10 w-10 rounded-xl grid place-items-center
                bg-indigo-500/20 text-indigo-200 ring-1 ring-inset ring-white/15
              "
            >
              <i className="pi pi-lock text-lg" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg md:text-xl font-semibold text-slate-900 dark:text-slate-100">
                {t('security.title')}
              </h3>
              <p className="text-xs md:text-sm text-slate-700/80 dark:text-slate-300/80">
                {t('security.subtitle')}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mt-5 md:p-8">
          <div
            className="
              flex flex-col md:flex-row md:items-center md:justify-between gap-4
              rounded-2xl border border-white/10 p-4 md:p-5
              bg-white/65 dark:bg-slate-900/40 backdrop-blur-xl
              shadow-[inset_0_1px_0_0_rgba(255,255,255,.06)]
            "
          >
            <div className="flex items-start md:items-center gap-3">
              <div
                className="
                  hidden md:grid h-10 w-10 place-items-center rounded-lg
                  bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-white/10
                "
                aria-hidden
              >
                <i className="pi pi-shield" />
              </div>
              <div>
                <div className="text-base md:text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {t('security.password.title')}
                </div>
                <p className="text-sm text-slate-700/85 dark:text-slate-300/85">
                  {t('security.password.desc')}
                </p>
              </div>
            </div>

            <Button
              label={t('security.password.changeBtn')}
              onClick={() => setVisible(true)}
              outlined
              className="
                !rounded-full !px-5 !py-2
                border border-amber-300/60 text-amber-400
                hover:!bg-amber-300/10 hover:!border-amber-300
                focus:!ring-2 focus:!ring-amber-300/60 focus:!ring-offset-2 focus:!ring-offset-slate-900
                transition-all duration-200
              "
            />
          </div>

          {/* Security tips from i18n */}
          {Array.isArray(tips) && tips.length > 0 && (
            <ul className="mt-5 space-y-1 text-xs text-slate-700/90 dark:text-slate-400/90 list-disc pl-5">
              {tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <ChangePasswordDialog visible={visible} setVisible={setVisible} />
    </div>
  );
};

export default ProfilePassword;
