import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  User,
  UserCheck,
  UserPlus,
  Gauge,
  QrCode,
  Warehouse,
  CheckCircle2,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthPageShell } from '../modules/auth/components/AuthPageShell';
import { AuthBrandPanel } from '../modules/auth/components/AuthBrandPanel';
import { AuthCard } from '../modules/auth/components/AuthCard';
import { AuthInput } from '../modules/auth/components/AuthInput';
import { PasswordInput } from '../modules/auth/components/PasswordInput';
import { AuthAlert } from '../modules/auth/components/AuthAlert';
import { AuthSubmitButton } from '../modules/auth/components/AuthSubmitButton';
import { useAcceptInvitation } from '../modules/invitation/hooks/useInvitationMutations';

const FEATURES = [
  {
    icon: Gauge,
    title: 'Precision Kiln & Moisture Tracking',
    description:
      'Real-time moisture content sensor telemetry from green log to kiln-cured specs across automated kilns.',
    badge: '10% MC',
  },
  {
    icon: QrCode,
    title: 'End-to-End Batch Traceability',
    description:
      'Trace CFT volumes, saw log allocations, and cutting tickets down to individual joinery work orders.',
    badge: 'CFT Ledger',
  },
  {
    icon: Warehouse,
    title: 'Multi-Yard & Depot Inventory',
    description:
      'Live ledger for raw logs, planed teak, sheesham planks, brass fittings, and dispatch shipments.',
    badge: 'DAC / CTG',
  },
];

export const AcceptInvitationPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch invitation info (checks if user already exists, org name, role)
  const {
    data: inviteInfo,
    isLoading: isCheckingInvite,
    error: inviteFetchError,
  } = useQuery({
    queryKey: ['invitation-info', token],
    queryFn: async () => {
      const res = await api.get(`/invitation/${token}/info`);
      return res.data?.data || res.data;
    },
    enabled: Boolean(token),
    retry: false,
  });

  const { mutate: acceptInvitation, isPending } = useAcceptInvitation();

  const isExistingUser = Boolean(inviteInfo?.userExists);
  const fetchErrorMessage =
    inviteFetchError?.response?.data?.message || inviteFetchError?.message;

  const handleAccept = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!token) {
      setErrorMsg('Invitation token is missing from the link.');
      return;
    }

    if (!isExistingUser && (!name.trim() || !password.trim())) {
      setErrorMsg('Full name and password are required to set up your account.');
      return;
    }

    const payload = isExistingUser
      ? { token }
      : { token, name: name.trim(), password };

    acceptInvitation(payload, {
      onSuccess: (data) => {
        setSuccessMsg(
          data?.message || 'Invitation accepted successfully! Redirecting to workspace...'
        );
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 1200);
      },
      onError: (err) => {
        setErrorMsg(
          err.response?.data?.message ||
            err.message ||
            'Failed to accept invitation. Please try again.'
        );
      },
    });
  };

  return (
    <AuthPageShell
      brand={
        <AuthBrandPanel
          subtitle="TIMBER OS • WORKSPACE ONBOARDING"
          features={FEATURES}
          footerLeft="Dhaka Plant #02 & Central Depots"
          footerRight="Encrypted TLS 1.3 Certified"
        />
      }
    >
      <AuthCard maxWidth="max-w-[530px]">
        {/* Header badge */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#ebdccd]/70">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ebdccd]/50 text-[#543b2a] text-[11px] font-semibold tracking-wide border border-[#ddcaa8]/50">
            {isExistingUser ? (
              <UserCheck className="w-3.5 h-3.5 text-[#8b5a2b]" />
            ) : (
              <UserPlus className="w-3.5 h-3.5 text-[#8b5a2b]" />
            )}
            {isExistingUser ? 'EXISTING MEMBER INVITE' : 'WORKSPACE INVITATION'}
          </div>
          <span className="text-[11px] font-mono text-[#8c7462]">INVITE-AUTH</span>
        </div>

        {/* Title */}
        <div className="mt-5">
          <h2 className="text-2xl font-bold tracking-tight text-[#2b170e]">
            Accept organization invitation
          </h2>
          <p className="mt-1 text-xs text-[#715440] leading-relaxed">
            {isCheckingInvite
              ? 'Verifying your invitation details...'
              : isExistingUser
              ? 'Your account is already registered. Click below to join the workspace immediately.'
              : 'Complete your operator profile below to accept the invitation and enter the workspace.'}
          </p>
        </div>

        {/* Invited Organization & Role Summary Card */}
        {inviteInfo && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#f7f2eb] border border-[#e3d5c1] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#ebdccd] flex items-center justify-center text-[#4a2a17] shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#2b170e] truncate">
                  {inviteInfo.organizationName}
                </div>
                <div className="text-[11px] font-mono text-[#715440] truncate">
                  {inviteInfo.email}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#3b1e0f] text-[#faf7f2] text-[10px] font-mono font-bold uppercase shrink-0">
              {inviteInfo.role}
            </span>
          </div>
        )}

        {!token && (
          <AuthAlert variant="warning" className="mt-5">
            No invitation token found in the URL. Please open the invitation link from your email.
          </AuthAlert>
        )}

        {fetchErrorMessage && (
          <AuthAlert variant="error" title="Invalid Invitation" className="mt-5">
            {fetchErrorMessage}
          </AuthAlert>
        )}

        {errorMsg && (
          <AuthAlert variant="error" title="Invitation Error" className="mt-5">
            {errorMsg}
          </AuthAlert>
        )}

        {successMsg && (
          <AuthAlert variant="success" title="Welcome Aboard" className="mt-5">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          </AuthAlert>
        )}

        {!isCheckingInvite && !fetchErrorMessage && token && (
          <form onSubmit={handleAccept} className="mt-6 space-y-4">
            {!isExistingUser && (
              <>
                <AuthInput
                  label="Full Name"
                  icon={User}
                  labelRight="Required"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tariqul Islam"
                />

                <div>
                  <PasswordInput
                    label="Password"
                    labelRight="(min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••••••"
                  />
                  <p className="mt-1 text-[11px] text-[#8c7462]">
                    Set a password to activate your new WoodCraft ERP account.
                  </p>
                </div>
              </>
            )}

            <AuthSubmitButton
              loading={isPending}
              disabled={Boolean(successMsg)}
              className="mt-2"
            >
              {isPending ? 'Accepting Invitation...' : 'Accept Invitation'}
            </AuthSubmitButton>
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 pt-5 border-t border-[#ebdccd]/80 flex items-center justify-between text-xs text-[#523c2d]">
          <span>WoodCraft ERP Access Control</span>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 font-semibold text-[#4a2a17] hover:underline"
          >
            <span>Go to Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </AuthCard>
    </AuthPageShell>
  );
};