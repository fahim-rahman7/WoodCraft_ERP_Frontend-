import { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Download,
  CreditCard,
  RefreshCw,
  Users,
  Cpu,
  Wallet,
  CheckCircle2,
  Lock,
  ArrowUpRight,
  X,
  Phone,
  Check,
  Minus,
} from 'lucide-react';
import { createCheckoutApi } from '../api/billing.api';

const PRO_INCLUSIONS = [
  {
    title: 'Up to 25 Plant Team Members',
    desc: 'Multi-role permissions for sawyers, QC clerks, and account managers.',
  },
  {
    title: '10 Shopfloor Workstations',
    desc: 'Real-time cutting ticket dispatch & ruggedized terminal integration.',
  },
  {
    title: 'Timber Transit & BFIDC Compliance',
    desc: 'Automated TP (Transit Pass) logging and forest royalty clearance reports.',
  },
  {
    title: 'Multi-Bay Kiln Moisture Telemetry',
    desc: 'Sensor integration with automated temperature and wood moisture alarms.',
  },
  {
    title: 'Full Bill of Materials (BOM) & Work Orders',
    desc: 'Multi-layer routing, saw kerf loss calculations, and raw board allocation.',
  },
  {
    title: 'Priority Field & Phone Support',
    desc: 'Direct access to Dhaka-based manufacturing solutions desk with < 2hr SLA.',
  },
];

const COMMUNITY_FEATURES = [
  { label: 'Up to 3 Team Members', included: true },
  { label: '1 Shopfloor Workstation', included: true },
  { label: 'Basic Raw Stock Logging', included: true },
  { label: 'Standard Manual Cut Lists', included: true },
  { label: 'Community Forum Support', included: true },
  { label: 'Kiln Moisture Telemetry', included: false },
  { label: 'BFIDC Transit Clearance', included: false },
];

const PRO_TIER_FEATURES = [
  'Up to 25 Plant Team Members',
  '10 Active Shopfloor Workstations',
  'Full Bill of Materials (BOM) & Work Orders',
  'Kiln Moisture Telemetry Integration',
  'Automated FIFO Material Issues',
  'BFIDC Forest Transit Compliance Ledger',
  'Priority Direct Phone Support',
];

const ENTERPRISE_FEATURES = [
  'Unlimited Members & Sub-Plants',
  'Unlimited Shopfloor Workstations',
  'Multi-tenant Organization Grouping',
  'Direct Bangladesh Forestry (BFD) API Sync',
  'Dedicated Industrial Accounts Engineer',
  'Custom High Availability ERP SLA (99.95%)',
  'On-premise Kiln SCADA Bridge Server',
];

export const BillingPage = () => {
  const [selectedPlan, setSelectedPlan] = useState('PRO');
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'annual'
  const [cusPhone, setCusPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const openCheckoutForPlan = (plan) => {
    setSelectedPlan(plan);
    setErrorMessage('');
    setShowCheckoutModal(true);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const data = await createCheckoutApi({ plan: selectedPlan, cusPhone });

      if (data?.data?.gatewayUrl) {
        // Redirect user to SSLCommerz Payment Gateway URL
        window.location.href = data.data.gatewayUrl;
      } else {
        setErrorMessage('Failed to get payment gateway URL.');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Something went wrong during checkout.');
    } finally {
      setLoading(false);
    }
  };

  const activeAmountLabel = selectedPlan === 'ENTERPRISE' ? '15,000' : '5,000';

  return (
    <div className="-m-6 lg:-m-8 min-h-full bg-[#faf7f2] text-[#2b170e] p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Global Error Banner */}
        {errorMessage && !showCheckoutModal && (
          <div className="p-3.5 rounded-lg bg-red-50 text-red-800 border border-red-200 text-xs font-medium flex items-center justify-between">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="text-red-600 hover:text-red-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 1. NBR e-TIN & BFIDC Verification Strip */}
        <div className="bg-[#f5efe6] border border-[#e3d5c1] rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#ebe0d0] border border-[#d8c4a8] flex items-center justify-center shrink-0 text-[#4a2a17]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#2b170e]">
                  NBR e-TIN &amp; BFIDC Registration Verified
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#e9decb] text-[#543b2a] rounded border border-[#d5c1a5]">
                  BIN: 002941829-0102
                </span>
              </div>
              <p className="text-xs text-[#715440] mt-0.5">
                Fiscal automated value-added tax deductions (15% Mushak-6.3) are active under National Board of Revenue Bangladesh.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[#f2e8da] text-[#3b1e0f] border border-[#d7c5ad] text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#6e472b]" />
              Mushak Ledger
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3b1e0f] hover:bg-[#2b170e] text-[#faf7f2] text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download Mushak 6.3 Tax Pack
            </button>
          </div>
        </div>

        {/* 2. Page Header + Payment Gateways Button */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pt-1">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#8b5a2b]">
              <span className="w-2 h-2 rounded-full bg-[#2e7d32]" />
              TIMBER ENTERPRISE LICENSING PORTAL / DIVISION 03 DHAKA HUB
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2b170e] mt-1">
              Subscription &amp; Billing Plans
            </h1>
            <p className="text-xs sm:text-sm text-[#715440] mt-1">
              Manage enterprise timber ERP licensing, active tier quotas, shopfloor telemetry nodes, and fiscal payment receipts for Bengal Timber Works Ltd.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="px-3 py-2 rounded-lg bg-[#f3ece1] border border-[#dfd1bc] text-[11px] font-mono text-[#543b2a] leading-tight">
              <div>Cycle: Monthly</div>
              <div>Post-Pay</div>
            </div>
            <button
              type="button"
              onClick={() => openCheckoutForPlan(selectedPlan)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#3b1e0f] hover:bg-[#2b170e] text-[#faf7f2] text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              <CreditCard className="w-4 h-4" />
              <span>Payment Gateways</span>
            </button>
          </div>
        </div>

        {/* 3. Top 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Active Subscription */}
          <div className="bg-white border border-[#e6d9c6] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                  ACTIVE SUBSCRIPTION
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#eaf6ed] text-[#1e6f38] border border-[#b9e0c4]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                  ACTIVE
                </span>
              </div>
              <div className="text-2xl font-extrabold text-[#2b170e] leading-tight mt-3">
                PRO INDUSTRIAL
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-[#efe6d8] bg-[#faf6f0] -mx-5 -mb-5 px-5 py-3 rounded-b-xl flex items-center justify-between text-xs text-[#543b2a]">
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#8b5a2b]" />
                Renews 04 Dec 2026
              </span>
              <span className="font-mono font-semibold text-[#2b170e]">৳ 5,000 / mo</span>
            </div>
          </div>

          {/* Card 2: Workspace Seats */}
          <div className="bg-white border border-[#e6d9c6] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                  WORKSPACE SEATS
                </span>
                <div className="w-7 h-7 rounded-md bg-[#f5efe6] border border-[#e3d5c1] flex items-center justify-center text-[#6e472b]">
                  <Users className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-[#2b170e] mt-3">
                12 / 25 <span className="font-bold">Members</span>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="text-[#715440]">Seat Allocation</span>
                <span className="font-mono font-semibold text-[#2b170e]">48% Occupied</span>
              </div>
              <div className="w-full h-2 bg-[#efe6d8] rounded-full overflow-hidden">
                <div className="h-full bg-[#4a2a17] rounded-full" style={{ width: '48%' }} />
              </div>
              <p className="text-[11px] text-[#8c7462] mt-2">
                13 licenses remaining in current pool
              </p>
            </div>
          </div>

          {/* Card 3: Production Workstations */}
          <div className="bg-white border border-[#e6d9c6] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                  PRODUCTION WORKSTATIONS
                </span>
                <div className="w-7 h-7 rounded-md bg-[#f5efe6] border border-[#e3d5c1] flex items-center justify-center text-[#6e472b]">
                  <Cpu className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-[#2b170e] mt-3">
                8 / 10 <span className="font-bold">Bays</span>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="text-[#715440]">Hardware Telemetry Nodes</span>
                <span className="font-mono font-semibold text-[#2b170e]">80% Active</span>
              </div>
              <div className="w-full h-2 bg-[#efe6d8] rounded-full overflow-hidden">
                <div className="h-full bg-[#8b5a2b] rounded-full" style={{ width: '80%' }} />
              </div>
              <p className="text-[11px] text-[#8c7462] mt-2">
                CNC Routers, Kiln Moisture &amp; Joinery Terminals
              </p>
            </div>
          </div>

          {/* Card 4: Upcoming Debit */}
          <div className="bg-white border border-[#e6d9c6] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                  UPCOMING DEBIT
                </span>
                <div className="w-7 h-7 rounded-md bg-[#f5efe6] border border-[#e3d5c1] flex items-center justify-center text-[#6e472b]">
                  <Wallet className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-2xl font-extrabold font-mono text-[#2b170e] mt-3">
                ৳ 5,000.00
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-[#efe6d8] bg-[#faf6f0] -mx-5 -mb-5 px-5 py-3 rounded-b-xl flex items-center justify-between text-[11px] text-[#543b2a]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2e7d32]" />
                VAT (15%) Included
              </span>
              <span className="font-mono font-semibold text-[#715440] uppercase">
                AUTO-DEBIT SSL
              </span>
            </div>
          </div>
        </div>

        {/* 4. Plant Profile + Current Active Plan Split Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Plant Profile */}
          <div className="lg:col-span-4 bg-white border border-[#e6d9c6] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                  PLANT PROFILE
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#f5efe6] text-[#543b2a] rounded border border-[#dfd1bc]">
                  TK-DH-01
                </span>
              </div>

              <div className="relative rounded-lg overflow-hidden border border-[#e3d5c1] bg-[#2b170e] h-44">
                <img
                  src="https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80"
                  alt="Sawmill Node Alpha"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1e1008]/90 via-[#1e1008]/50 to-transparent px-3 py-2.5 flex items-center justify-between text-white">
                  <span className="text-xs font-semibold">Sawmill Node Alpha</span>
                  <span className="px-2 py-0.5 rounded bg-[#2b170e]/90 border border-white/15 text-[10px] font-mono">
                    11.4% MC AVG
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#715440]">Log Registry sync:</span>
                  <span className="font-mono font-semibold text-[#2b170e]">BFIDC-90812</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#715440]">Primary Species:</span>
                  <span className="font-semibold text-[#2b170e]">Chittagong Teak</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#efe6d8]">
              <div className="w-full py-2 px-3 rounded-lg bg-[#faf6f0] border border-[#e8dccb] text-[11px] text-[#543b2a] flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2e7d32] shrink-0" />
                <span>Industrial SLA: 99.9% Up</span>
              </div>
            </div>
          </div>

          {/* Right Column: Current Active Plan Details */}
          <div className="lg:col-span-8 bg-white border border-[#e6d9c6] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#3b1e0f] text-[#faf7f2]">
                      CURRENT ACTIVE PLAN
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#2e7d32] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]" />
                      Active &amp; In Good Standing
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b170e] mt-2">
                    PRO INDUSTRIAL PLAN
                  </h2>
                </div>

                <div className="sm:text-right">
                  <div className="flex items-baseline sm:justify-end gap-1">
                    <span className="text-lg font-mono font-bold text-[#8b5a2b]">৳</span>
                    <span className="text-3xl font-extrabold font-mono text-[#2b170e]">5,000</span>
                    <span className="text-xs text-[#715440]">/ month</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#8c7462] mt-0.5">
                    Auto-renews via SSLCommerz Recurring
                  </div>
                </div>
              </div>

              {/* Next Billing Callout */}
              <div className="mt-4 bg-[#faf6f0] border border-[#ebdecb] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5 text-[#3b1e0f]">
                  <RefreshCw className="w-4 h-4 text-[#8b5a2b] shrink-0" />
                  <span>
                    Next billing date scheduled on{' '}
                    <strong className="font-bold">04 December 2026</strong>. Auto-debiting corporate account via City Bank gateway.
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold text-[#8c7462] shrink-0">
                  CYCLE #24
                </span>
              </div>

              {/* Active Enterprise Inclusions */}
              <div className="mt-6">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462] mb-3.5">
                  ACTIVE ENTERPRISE INCLUSIONS
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {PRO_INCLUSIONS.map((item) => (
                    <div key={item.title} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#4a2a17] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#2b170e]">{item.title}</div>
                        <p className="text-[11px] text-[#715440] leading-relaxed mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Security & Action Bar */}
            <div className="mt-6 pt-4 border-t border-[#efe6d8] bg-[#faf6f0] -mx-6 -mb-6 px-6 py-4 rounded-b-xl flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#543b2a]">
                <Lock className="w-3.5 h-3.5 text-[#8b5a2b]" />
                <span>Payment Protected 256-bit</span>
                <span>•</span>
                <span>Billing Contact: accounts@bengaltimber.com.bd</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openCheckoutForPlan(selectedPlan)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#f2e8da] text-[#3b1e0f] border border-[#d7c5ad] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#6e472b]" />
                  Manage Payment Method
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#f2e8da] text-[#3b1e0f] border border-[#d7c5ad] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#6e472b]" />
                  Tax Clearance Certificate
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Available Subscription Tiers Section */}
        <div className="pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                SCALE YOUR MANUFACTURING FLEET
              </div>
              <h2 className="text-2xl font-extrabold text-[#2b170e] mt-0.5">
                Available Subscription Tiers
              </h2>
              <p className="text-xs text-[#715440] mt-1">
                Upgrade or modify licensing capacities according to active kiln chambers and machine bays.
              </p>
            </div>

            {/* Billing Cycle Switcher */}
            <div className="inline-flex items-center bg-[#f3ece1] p-1 rounded-lg border border-[#dfd1bc] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-[#2b170e] shadow-2xs'
                    : 'text-[#715440] hover:text-[#2b170e]'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-white text-[#2b170e] shadow-2xs'
                    : 'text-[#715440] hover:text-[#2b170e]'
                }`}
              >
                <span>Annual License</span>
                <span className="px-1.5 py-0.5 rounded bg-[#3b1e0f] text-[#faf7f2] text-[10px] font-mono">
                  Save 15%
                </span>
              </button>
            </div>
          </div>

          {/* 3 Tier Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Tier 1: Community Tier */}
            <div className="bg-white border border-[#e6d9c6] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#2b170e]">COMMUNITY TIER</h3>
                    <p className="text-xs text-[#715440] mt-1">
                      For artisanal woodworkers and single sawmills.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-[#f5efe6] border border-[#dfd1bc] text-[11px] font-semibold text-[#543b2a]">
                    Starter
                  </span>
                </div>

                <div className="mt-5 pb-5 border-b border-[#efe6d8]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-mono font-bold text-[#8b5a2b]">৳</span>
                    <span className="text-3xl font-extrabold font-mono text-[#2b170e]">0</span>
                    <span className="text-xs text-[#715440]">/ forever</span>
                  </div>
                  <p className="text-[11px] text-[#8c7462] mt-1">
                    Free basic shopfloor tracking
                  </p>
                </div>

                <div className="mt-5">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462] mb-3">
                    INCLUDED QUOTA
                  </div>
                  <ul className="space-y-2.5 text-xs">
                    {COMMUNITY_FEATURES.map((feat) => (
                      <li
                        key={feat.label}
                        className={`flex items-center gap-2.5 ${
                          feat.included ? 'text-[#3b1e0f]' : 'text-[#a69382] line-through'
                        }`}
                      >
                        {feat.included ? (
                          <Check className="w-4 h-4 text-[#4a2a17] shrink-0" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#b8a696] shrink-0" />
                        )}
                        <span>{feat.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openCheckoutForPlan('PRO')}
                className="mt-7 w-full py-2.5 px-4 rounded-lg bg-[#faf6f0] hover:bg-[#f2e8da] text-[#3b1e0f] border border-[#dfd1bc] text-xs font-bold transition-colors cursor-pointer"
              >
                Downgrade to Free
              </button>
            </div>

            {/* Tier 2: Pro Industrial (Highlighted Current Plan) */}
            <div className="relative bg-white border-2 border-[#4a2a17] rounded-xl p-6 flex flex-col justify-between shadow-md">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#3b1e0f] text-[#faf7f2] text-[10px] font-mono font-bold uppercase tracking-wider">
                ★ CURRENT PLAN
              </div>

              <div>
                <div className="flex items-start justify-between gap-2 pt-1">
                  <div>
                    <h3 className="text-base font-extrabold text-[#2b170e]">PRO INDUSTRIAL</h3>
                    <p className="text-xs text-[#715440] mt-1">
                      For expanding joinery plants &amp; commercial sawmills.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-[#f5efe6] border border-[#dfd1bc] text-[11px] font-semibold text-[#543b2a]">
                    Active
                  </span>
                </div>

                <div className="mt-5 pb-5 border-b border-[#efe6d8]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-mono font-bold text-[#8b5a2b]">৳</span>
                    <span className="text-3xl font-extrabold font-mono text-[#2b170e]">
                      {billingCycle === 'annual' ? '4,250' : '5,000'}
                    </span>
                    <span className="text-xs text-[#715440]">/ month</span>
                  </div>
                  <p className="text-[11px] font-mono text-[#8b5a2b] mt-1">
                    Billed {billingCycle === 'annual' ? 'annually' : 'monthly'} with VAT receipt
                  </p>
                </div>

                <div className="mt-5">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462] mb-3">
                    ALL COMMUNITY FEATURES, PLUS
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#3b1e0f]">
                    {PRO_TIER_FEATURES.map((label) => (
                      <li key={label} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#4a2a17] shrink-0" />
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openCheckoutForPlan('PRO')}
                className="mt-7 w-full py-2.5 px-4 rounded-lg bg-[#f5efe6] hover:bg-[#ebe0d0] text-[#3b1e0f] border border-[#dfd1bc] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#4a2a17]" />
                <span>Current Active Plan</span>
              </button>
            </div>

            {/* Tier 3: Enterprise */}
            <div className="bg-white border border-[#e6d9c6] rounded-xl p-6 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#2b170e]">ENTERPRISE</h3>
                    <p className="text-xs text-[#715440] mt-1">
                      For multi-depot timber corporations &amp; export lines.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-[#3b1e0f] text-[#faf7f2] text-[11px] font-semibold">
                    Conglomerate
                  </span>
                </div>

                <div className="mt-5 pb-5 border-b border-[#efe6d8]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-mono font-bold text-[#8b5a2b]">৳</span>
                    <span className="text-3xl font-extrabold font-mono text-[#2b170e]">
                      {billingCycle === 'annual' ? '12,750' : '15,000'}
                    </span>
                    <span className="text-xs text-[#715440]">/ month</span>
                  </div>
                  <p className="text-[11px] text-[#8c7462] mt-1">
                    Tailored invoicing &amp; custom SLAs
                  </p>
                </div>

                <div className="mt-5">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462] mb-3">
                    ALL PRO FEATURES, PLUS
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#3b1e0f]">
                    {ENTERPRISE_FEATURES.map((label) => (
                      <li key={label} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#4a2a17] shrink-0" />
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openCheckoutForPlan('ENTERPRISE')}
                className="mt-7 w-full py-2.5 px-4 rounded-lg bg-[#3b1e0f] hover:bg-[#2b170e] text-[#faf7f2] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Upgrade to Enterprise</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SSLCommerz Checkout Drawer/Modal (Preserves createCheckoutApi({ plan, cusPhone })) */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-[#1e1008]/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#dfd1bc] rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8b5a2b]">
                  SSLCOMMERZ GATEWAY CHECKOUT
                </span>
                <h3 className="text-xl font-extrabold text-[#2b170e] mt-0.5">
                  {selectedPlan === 'ENTERPRISE' ? 'ENTERPRISE Plan' : 'PRO Plan'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="p-1.5 rounded-lg text-[#715440] hover:bg-[#f5efe6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#715440] mt-2">
              Upgrade your organization plan to activate member invitations and full ERP features.
            </p>

            {errorMessage && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleCheckout} className="mt-5 space-y-4">
              {/* Plan Selector inside Checkout */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPlan('PRO')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedPlan === 'PRO'
                      ? 'border-[#3b1e0f] bg-[#faf6f0]'
                      : 'border-[#e6d9c6] bg-white hover:bg-[#faf6f0]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#2b170e]">PRO Plan</div>
                  <div className="text-sm font-mono font-extrabold text-[#4a2a17] mt-0.5">
                    ৳5,000<span className="text-[10px] font-normal text-[#715440]">/mo</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlan('ENTERPRISE')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedPlan === 'ENTERPRISE'
                      ? 'border-[#3b1e0f] bg-[#faf6f0]'
                      : 'border-[#e6d9c6] bg-white hover:bg-[#faf6f0]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#2b170e]">ENTERPRISE</div>
                  <div className="text-sm font-mono font-extrabold text-[#4a2a17] mt-0.5">
                    ৳15,000<span className="text-[10px] font-normal text-[#715440]">/mo</span>
                  </div>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3b1e0f] mb-1.5">
                  Phone Number{' '}
                  <span className="text-[#8c7462] font-normal">
                    (Required for SSLCommerz payment)
                  </span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8b5a2b] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="017xxxxxxxx"
                    value={cusPhone}
                    onChange={(e) => setCusPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#d5c3aa] bg-[#faf7f2] text-sm font-mono text-[#2b170e] focus:outline-none focus:ring-2 focus:ring-[#4a2a17] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#3b1e0f] hover:bg-[#2b170e] active:bg-[#1e1008] disabled:opacity-50 text-[#faf7f2] font-semibold rounded-lg text-sm transition-all shadow-xs cursor-pointer"
              >
                {loading
                  ? 'Initializing SSLCommerz Gateway...'
                  : `Proceed to Pay ৳${activeAmountLabel}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};