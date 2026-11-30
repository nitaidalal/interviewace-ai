import { Link, Outlet, useLocation } from "react-router-dom";
import { motion as Motion, MotionConfig } from "framer-motion";
import { FiActivity, FiCheckCircle, FiFileText, FiMic } from "react-icons/fi";
import { APP_NAME, ROUTES } from "../../utils/constants.js";

const FEATURES = [
  { icon: FiMic, label: "Mock interviews" },
  { icon: FiCheckCircle, label: "Personalised feedback" },
  { icon: FiFileText, label: "Resume insights" },
];

const TABS = [
  { to: ROUTES.LOGIN, label: "Sign in" },
  { to: ROUTES.REGISTER, label: "Create account" },
];

const Brand = ({ onPhoto = false }) => (
  <Link
    to={ROUTES.HOME}
    aria-label={`${APP_NAME} home`}
    className={`inline-flex w-fit items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 ${onPhoto ? "!text-white" : "!text-[var(--color-text-primary)]"}`}
  >
    <span className="grid size-9 place-items-center rounded-xl bg-orange-500 text-xl text-white shadow-sm">
      <FiActivity aria-hidden="true" />
    </span>
    {APP_NAME}
  </Link>
);

const AuthTabs = ({ isRegister }) => (
  <nav
    aria-label="Account options"
    className="relative my-5 grid grid-cols-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-hover)] p-1"
  >
    <Motion.div
      aria-hidden="true"
      className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-[var(--color-bg)] shadow-sm"
      initial={false}
      animate={{ x: isRegister ? "100%" : "0%" }}
      transition={{ type: "spring", stiffness: 400, damping: 35 }}
    />
    {TABS.map((tab) => (
      <Link
        key={tab.to}
        to={tab.to}
        aria-current={tab.to === (isRegister ? ROUTES.REGISTER : ROUTES.LOGIN) ? "page" : undefined}
        className="relative rounded-lg py-2.5 text-center text-sm font-medium !text-[var(--color-text-secondary)] transition-colors aria-[current=page]:!text-[var(--color-text-primary)] focus-visible:outline-2 focus-visible:outline-orange-500"
      >
        {tab.label}
      </Link>
    ))}
  </nav>
);

const AuthScreen = () => {
  const isRegister = useLocation().pathname === ROUTES.REGISTER;

  return (
    <MotionConfig reducedMotion="user">
      <main className="grid h-dvh min-h-0 overflow-hidden bg-[var(--color-bg)] p-3 lg:grid-cols-[0.95fr_1.05fr] lg:gap-4 lg:p-4">
        <section
          aria-label={`Prepare with ${APP_NAME}`}
          className="relative isolate hidden min-h-0 flex-col justify-between overflow-hidden rounded-[28px] bg-zinc-900 p-7 lg:flex xl:p-9"
        >
          <img
            src="/interviewAceAi-image.png"
            alt="Siddharth Rao, Senior Software Engineer, seated at his laptop"
            width="1536"
            height="1024"
            fetchPriority="high"
            className="absolute inset-0 -z-20 size-full object-cover object-[48%_center]"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/5 to-black/95" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-gradient-to-t from-[#17130f] via-[#17130f]/70 to-transparent" />
          <div className="space-y-5">
            <Brand onPhoto />
            <div className="w-fit rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-white backdrop-blur-md">
              <p className="text-sm font-semibold">Siddharth Rao</p>
              <p className="mt-0.5 text-xs text-orange-200">Senior Software Engineer</p>
            </div>
          </div>

          <div className="max-w-lg">
            <h1 className="text-[clamp(30px,3.2vw,50px)] leading-[1.08] font-semibold tracking-[-0.045em] !text-white">
              A little practice.
              <br />
              <span className="text-orange-300">A lot more confidence.</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Your next opportunity deserves your best. Practice interviews,
              learn from feedback, and sharpen your resume with {APP_NAME}.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/20 pt-4 [@media(max-height:650px)]:mt-4">
              {FEATURES.map((feature) => (
                <li key={feature.label} className="flex items-center gap-1.5 text-[11px] font-medium text-white/85">
                  <feature.icon aria-hidden="true" className="shrink-0 text-orange-300" />
                  {feature.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="auth-title" className="flex min-h-0 flex-col px-3 py-3 sm:px-8 lg:px-8 xl:px-14">
          <header className="flex shrink-0 items-center justify-between gap-4 lg:justify-end">
            <div className="lg:hidden"><Brand /></div>
            <Link to={ROUTES.HOME} className="rounded text-xs !text-[var(--color-text-secondary)] hover:!text-orange-600 focus-visible:outline-2 focus-visible:outline-orange-500">
              Back to home
            </Link>
          </header>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="m-auto w-full max-w-[390px] py-5 [&_form]:gap-4 [&_input]:min-h-11 [&_input]:rounded-xl [&_input]:bg-[var(--color-surface)] [&_form>button[type=submit]]:min-h-12 [&_form>button[type=submit]]:bg-none [&_form>button[type=submit]]:bg-orange-700 [&_form>button[type=submit]]:text-sm [&_form>button[type=submit]]:font-semibold [&_form>button[type=submit]]:shadow-[0_6px_18px_-8px_#c2410c80] [&_form>button[type=submit]]:hover:bg-orange-800">
              <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[var(--color-text-secondary)]">YOUR NEXT CHAPTER STARTS HERE</p>
              <h2 id="auth-title" className="text-[clamp(28px,2.5vw,38px)] leading-tight font-semibold tracking-[-0.04em]">
                {isRegister ? "Make room for growth." : "Welcome back."}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {isRegister
                  ? "Create an account and take the first step towards your next great interview."
                  : "Ready for your next step? Sign in to continue your preparation."}
              </p>
              <AuthTabs isRegister={isRegister} />
              <div className="min-h-[340px] [@media(max-height:650px)]:min-h-0">
                <Outlet />
              </div>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
};

export default AuthScreen;
