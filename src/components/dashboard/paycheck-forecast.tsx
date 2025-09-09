import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, Target } from "lucide-react";
import { Money } from "@/utils/money";

export function PaycheckForecast() {
  const forecast = {
    gross: 425000,
    deductions: 35000,
    taxes: 85000,
    net: 305000,
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Paycheck Forecast</CardTitle>
        </div>
        <CardDescription>Next Payday: Friday, July 26, 2024</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold font-headline text-primary mb-4">
          {Money.format(forecast.net)}
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Gross Earnings</span>
            <span>{Money.format(forecast.gross)}</span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">Deductions</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-3 w-3 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>401k: $200.00</p>
                    <p>Health Insurance: $150.00</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <span className="text-destructive">-{Money.format(forecast.deductions)}</span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">Taxes</span>
               <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-3 w-3 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Federal: $600.00</p>
                    <p>State: $200.00</p>
                    <p>FICA: $50.00</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <span className="text-destructive">-{Money.format(forecast.taxes)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
