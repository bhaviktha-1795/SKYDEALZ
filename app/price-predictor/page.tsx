'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AuthGuard } from '@/components/auth-guard';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {         
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockFlights } from '@/lib/mock-data';
import { formatPrice } from '@/lib/utils-flight';
import {
  aggregateByRouteAndBucket,
  buildSamplesFromBookings,
  LEAD_TIME_BUCKET_LABEL,
  LEAD_TIME_BUCKET_ORDER,
  loadAllBookingsFromStorage,
  predictPriceForFlight,
  routeKey,
  type BookingSample,
} from '@/lib/price-prediction';
import { BarChart3, Info, TrendingUp } from 'lucide-react';

export default function PricePredictorPage() {
  const [samples, setSamples] = useState<BookingSample[]>([]);
  const [flightId, setFlightId] = useState(mockFlights[0]?.id ?? '');

  const refresh = useCallback(() => {
    const bookings = loadAllBookingsFromStorage();
    setSamples(buildSamplesFromBookings(bookings, mockFlights));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  const selectedFlight = useMemo(
    () => mockFlights.find((f) => f.id === flightId) ?? mockFlights[0],
    [flightId]
  );

  const prediction = useMemo(() => {
    if (!selectedFlight) return null;
    return predictPriceForFlight(selectedFlight, new Date(), samples);
  }, [selectedFlight, samples]);

  const bucketStats = useMemo(() => {
    if (!selectedFlight) return [];
    return aggregateByRouteAndBucket(samples, routeKey(selectedFlight));
  }, [selectedFlight, samples]);

  const routeSampleCount = useMemo(() => {
    if (!selectedFlight) return 0;
    const rk = routeKey(selectedFlight);
    return samples.filter((s) => s.routeKey === rk).length;
  }, [selectedFlight, samples]);

  return (
    <AuthGuard>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">Price insights</h1>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Estimates combine the catalog fare with destination demand, travel season at your arrival city,
              how soon you fly, seat scarcity, routing, and cabin—then lightly anchor to past paid fares from
              bookings in this browser when available.
            </p>
          </div>

          <Card className="p-6 mb-8">
            <Label className="text-sm font-medium text-foreground mb-3 block">Flight</Label>
            <Select value={flightId} onValueChange={setFlightId}>
              <SelectTrigger className="w-full max-w-xl">
                <SelectValue placeholder="Choose a flight" />
              </SelectTrigger>
              <SelectContent>
                {mockFlights.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.departure.code} → {f.arrival.code} · {f.airline} · {f.flightNumber} (
                    {formatPrice(f.price)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>

          {selectedFlight && prediction && (
            <>
              <Card className="p-6 mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-4">Factor breakdown</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Each step multiplies the running estimate. Final number blends the model with past bookings when
                  we have them ({Math.round(prediction.daysUntilDeparture)} days before departure).
                </p>
                <div className="overflow-x-auto rounded-md border border-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 text-left border-b border-border">
                        <th className="p-3 font-medium">Factor</th>
                        <th className="p-3 font-medium">Detail</th>
                        <th className="p-3 font-medium text-right">×</th>
                        <th className="p-3 font-medium text-right">After</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prediction.steps.map((row) => (
                        <tr key={row.key} className="border-b border-border last:border-0">
                          <td className="p-3 text-foreground font-medium">{row.title}</td>
                          <td className="p-3 text-muted-foreground max-w-md">{row.detail}</td>
                          <td className="p-3 text-right tabular-nums text-foreground">
                            {row.multiplier === 1 ? '—' : row.multiplier.toFixed(3)}
                          </td>
                          <td className="p-3 text-right tabular-nums font-medium text-foreground">
                            {formatPrice(row.priceAfter)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-end sm:justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Model (factors only)</p>
                    <p className="text-xl font-semibold text-foreground">
                      {formatPrice(prediction.modelPricePerTicket)}
                    </p>
                  </div>
                  <div className="flex items-start gap-3 sm:text-right">
                    <TrendingUp className="w-6 h-6 text-primary shrink-0 sm:order-2 mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">
                        Final predicted fare / ticket
                      </p>
                      <p className="text-3xl font-bold text-foreground">
                        {formatPrice(prediction.predictedPerTicket)}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        List {formatPrice(prediction.listPricePerTicket)} · Confidence{' '}
                        <span className="capitalize text-foreground">{prediction.confidence}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid gap-6 md:grid-cols-2 mb-8">
                <Card className="p-6">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-lg font-semibold text-foreground mb-1">Destination & season</h2>
                      <p className="text-sm text-foreground mb-2">{prediction.destinationSummary}</p>
                      <p className="text-sm text-muted-foreground">{prediction.seasonSummary}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-lg font-semibold text-foreground mb-1">How it works</h2>
                      <p className="text-sm text-muted-foreground">{prediction.explanation}</p>
                      {prediction.historyBlend && (
                        <p className="text-sm text-muted-foreground mt-3">
                          History anchor: {formatPrice(prediction.historyBlend.impliedFromHistory)} from paid ÷
                          list {((prediction.historyBlend.observedRatio ?? 0) * 100).toFixed(1)}% · blend{' '}
                          {(prediction.historyBlend.weight * 100).toFixed(0)}%.
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mt-3">
                        This route has{' '}
                        <span className="font-medium text-foreground">{routeSampleCount}</span> past booking
                        {routeSampleCount === 1 ? '' : 's'}. Lead-time group:{' '}
                        <span className="font-medium text-foreground">
                          {LEAD_TIME_BUCKET_LABEL[prediction.currentBucket]}
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              <Card className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Historical averages by booking lead time
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Same route ({selectedFlight.departure.code} → {selectedFlight.arrival.code}): average paid per
                  ticket and sample size for each window between booking time and departure.
                </p>
                <div className="overflow-x-auto rounded-md border border-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 text-left border-b border-border">
                        <th className="p-3 font-medium">Lead time</th>
                        <th className="p-3 font-medium">Bookings</th>
                        <th className="p-3 font-medium">Avg paid / ticket</th>
                        <th className="p-3 font-medium">Avg paid ÷ list</th>
                      </tr>
                    </thead>
                    <tbody>
                      {LEAD_TIME_BUCKET_ORDER.map((bucket) => {
                        const row = bucketStats.find((b) => b.bucket === bucket);
                        const count = row?.count ?? 0;
                        return (
                          <tr key={bucket} className="border-b border-border last:border-0">
                            <td className="p-3 text-foreground">{LEAD_TIME_BUCKET_LABEL[bucket]}</td>
                            <td className="p-3 text-muted-foreground">{count === 0 ? '—' : count}</td>
                            <td className="p-3 text-foreground">
                              {count === 0 ? '—' : formatPrice(row!.avgPaidPerTicket)}
                            </td>
                            <td className="p-3 text-muted-foreground">
                              {count === 0 ? '—' : `${(row!.avgRatio * 100).toFixed(1)}%`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      </main>
      <Footer />
    </AuthGuard>
  );
}
