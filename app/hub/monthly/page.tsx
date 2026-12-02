import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESSES, getLookups, getRecentMonthly } from "@/lib/hub/data";
import { addTransaction } from "@/app/hub/actions";
import ActionForm from "@/components/hub/ActionForm";
import ConfirmDelete from "@/components/hub/ConfirmDelete";
import { Amount, DoubleRule, Empty, Field, PageHeader, Panel, SectionHeading, capsCls, inputCls, linkCls } from "@/components/hub/ui";
import { day, money, num, phoenixLastMonth } from "@/components/hub/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Monthly entries | Private hub" }, robots: { index: false, follow: false } };

const RECENT = 20;

export default async function MonthlyPage() {
  const [recent, lookups] = await Promise.all([getRecentMonthly(RECENT), getLookups()]);

  const lastMonth = phoenixLastMonth();

  const propertyName: Record<number, string> = {};
  lookups.properties.forEach((p) => {
    propertyName[p.id] = p.name;
  });
  const vehicleName: Record<number, string> = {};
  lookups.vehicles.forEach((v) => {
    vehicleName[v.id] = v.name;
  });
  const bizName: Record<string, string> = {};
  BUSINESSES.forEach((b) => {
    bizName[b.slug] = b.name;
  });

  return (
    <>
      <PageHeader
        folio="v."
        section="Monthly entries"
        title={
          <>
            Close the month, <span className="italic text-teal-deep">one line at a time.</span>
          </>
        }
        lede="Any income or expense you want to put against a month, such as an advisory retainer or the Greek rent."
      />

      <section aria-label="How this page works">
        <DoubleRule />
        <p className="py-7 text-[14px] leading-relaxed text-ink-muted">
          <a href="#other" className={cn(linkCls, "font-medium")}>
            Monthly income or expense
          </a>{" "}
          adds a ledger line dated the 1st of the month you pick. Turo and Outdoorsy trips logged on the Vehicles &amp; RVs page are
          already booked, so do not enter those payouts here as well. Prop trading is tracked in Moonbag, not here.
        </p>
      </section>

      {/* Monthly income or expense */}
      <section className="mt-16" aria-labelledby="other">
        <SectionHeading id="other" title="Other income or expense for a month" note="Booked on the 1st of the month" />
        <Panel className="p-5 md:p-7">
          <ActionForm action={addTransaction} submitLabel="Record entry" pendingLabel="Recording…" successMessage="Recorded. It is in the list below.">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Month">
                <input name="month" type="month" required defaultValue={lastMonth} className={`${inputCls} tabular`} />
              </Field>
              <Field label="Book">
                <select name="business" defaultValue="advisory" required className={inputCls}>
                  {BUSINESSES.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>
              <fieldset className="sm:col-span-2">
                <legend className={capsCls}>Direction</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["income", "expense"] as const).map((d) => (
                    <label
                      key={d}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md border border-line-strong bg-bg-raised px-3 py-2 text-[14px] text-ink transition-colors has-[:checked]:border-navy has-[:checked]:bg-bg-sunken"
                    >
                      <input type="radio" name="direction" value={d} defaultChecked={d === "income"} required className="accent-[#0B1A2A]" />
                      {d === "income" ? "Income" : "Expense"}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Amount">
                <input name="amount" inputMode="decimal" required placeholder="0.00" autoComplete="off" className={`${inputCls} tabular`} />
              </Field>
              <Field label="Currency">
                <select name="currency" defaultValue="USD" className={inputCls}>
                  <option value="USD">USD, US dollar</option>
                  <option value="EUR">EUR, euro</option>
                </select>
              </Field>
              <Field label="Category" hint="e.g. retainer, rent" className="sm:col-span-2">
                <input name="category" placeholder="retainer" className={inputCls} />
              </Field>
              <Field label="Property" hint="optional" className="sm:col-span-2">
                <select name="property_id" defaultValue="" className={inputCls}>
                  <option value="">No property</option>
                  {lookups.properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.currency})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Car or RV" hint="optional" className="sm:col-span-2">
                <select name="vehicle_id" defaultValue="" className={inputCls}>
                  <option value="">No car</option>
                  {lookups.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Note" hint="optional" className="sm:col-span-2 lg:col-span-4">
                <input name="description" placeholder="e.g. October retainer, client A" className={inputCls} />
              </Field>
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-dim">
              For Greek rent, choose Rentals, the property, and EUR. For a Phoenix property choose USD. Pick the property so the amount
              shows in that property&rsquo;s own cash flow. Need an exact day instead of a month? Use{" "}
              <Link href="/hub/money#add" className={linkCls}>
                Income &amp; Expenses
              </Link>
              .
            </p>
          </ActionForm>
        </Panel>

        <div className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line-strong pb-2.5">
            <h3 className="font-display text-[18px] italic tracking-[-0.01em] text-ink">Latest {RECENT} ledger entries</h3>
            <Link href="/hub/money" className={cn(linkCls, "text-[13px]")}>
              Open the full ledger
            </Link>
          </div>
          {recent.length === 0 ? (
            <Empty title="Nothing in the ledger yet." className="mt-4 border-t-0">
              Record the first entry above, for example last month&rsquo;s advisory retainer or the rent from one of the properties.
            </Empty>
          ) : (
            <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
              <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className={cn(capsCls, "w-[112px] py-2.5 pr-4")}>
                      Date
                    </th>
                    <th scope="col" className={cn(capsCls, "w-[120px] py-2.5 pr-4")}>
                      Book
                    </th>
                    <th scope="col" className={cn(capsCls, "py-2.5 pr-4")}>
                      Category and note
                    </th>
                    <th scope="col" className={cn(capsCls, "w-[150px] py-2.5 pr-4")}>
                      Against
                    </th>
                    <th scope="col" className={cn(capsCls, "w-[140px] py-2.5 pr-4 text-right")}>
                      Amount
                    </th>
                    <th scope="col" className="w-[150px] py-2.5">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((t) => {
                    const against = t.property_id != null ? propertyName[t.property_id] : t.vehicle_id != null ? vehicleName[t.vehicle_id] : undefined;
                    const signedAmount = t.direction === "income" ? num(t.amount) : -num(t.amount);
                    return (
                      <tr key={t.id} className="border-b border-line align-top transition-colors hover:bg-bg-raised">
                        <td className="tabular whitespace-nowrap py-3 pr-4 text-ink-muted">{day(t.txn_date)}</td>
                        <td className="py-3 pr-4 text-ink">{bizName[t.business] ?? t.business}</td>
                        <td className="py-3 pr-4">
                          <span className="font-medium text-ink">{t.category}</span>
                          {t.description ? <span className="text-ink-muted"> &middot; {t.description}</span> : null}
                          {t.source && t.source !== "manual" ? (
                            <span className="ml-2 text-[11px] uppercase tracking-[0.1em] text-ink-dim">via {t.source}</span>
                          ) : null}
                        </td>
                        <td className="py-3 pr-4 text-ink-muted">{against ?? <span className="text-ink-dim">&mdash;</span>}</td>
                        <td className="py-3 pr-4 text-right">
                          <Amount value={signedAmount} currency={t.currency} cents signed colored className="font-medium" />
                        </td>
                        <td className="py-2 text-right">
                          <ConfirmDelete id={t.id} label={`${t.category} on ${day(t.txn_date)}, ${money(t.amount, t.currency, { cents: true })}`} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
