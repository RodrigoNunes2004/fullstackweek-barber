"use client";

import { Button } from "@/app/_components/ui/button";
import { Calendar } from "@/app/_components/ui/calendar";
import { Card, CardContent } from "@/app/_components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/app/_components/ui/sheet";
import { Barbershop, Booking, Service } from "@prisma/client";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { generateDayTimeList } from "../_helpers/hours";
import { addDays, format, setHours, setMinutes } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getDayBookings } from "../_actions/get-day-bookings";
import { saveBooking } from "../_actions/save-booking";
import BookingInfo from "@/app/_components/booking-info";

interface ServiceItemProps {
  barbershop: Barbershop;
  service: Service;
  isAuthenticated: boolean;
}

const ServiceItem = ({
  service,
  barbershop,
  isAuthenticated,
}: ServiceItemProps) => {
  const router = useRouter();

  const { data } = useSession();

  const [date, setDate] = useState<Date | undefined>(undefined);
  const [hour, setHour] = useState<string | undefined>();
  const [submitIsLoading, setSubmitIsLoading] = useState(false);
  const [sheetIsOpen, setSheetIsOpen] = useState(false);
  const [dayBookings, setDayBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!date) {
      return;
    }

    const refreshAvailableHours = async () => {
      const _dayBookings = await getDayBookings(barbershop.id, date);
      setDayBookings(_dayBookings);
    };

    refreshAvailableHours();
  }, [date, barbershop.id]);

  const handleDateClick = (date: Date | undefined) => {
    setDate(date);
    setHour(undefined);
  };

  const handleHourClick = (time: string) => {
    setHour(time);
  };

  const handleBookingClick = () => {
    if (!isAuthenticated) {
      return signIn("google");
    }
  };

  const handleBookingSubmit = async () => {
    setSubmitIsLoading(true);

    try {
      if (!hour || !date || !data?.user) {
        return;
      }

      const dateHour = Number(hour.split(":")[0]);
      const dateMinutes = Number(hour.split(":")[1]);

      const newDate = setMinutes(setHours(date, dateHour), dateMinutes);

      await saveBooking({
        serviceId: service.id,
        barbershopId: barbershop.id,
        date: newDate,
        userId: (data.user as any).id,
      });

      setSheetIsOpen(false);
      setHour(undefined);
      setDate(undefined);
      toast("Booking successfully made!", {
        description: format(newDate, "'For'dd MMMM 'at' HH':'mm'.'", {}),
        action: {
          label: "Visualization",
          onClick: () => router.push("/bookings"),
        },
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitIsLoading(false);
    }
  };

  const timeList = useMemo(() => {
    if (!date) {
      return [];
    }

    return generateDayTimeList(date).filter((time) => {
      const timeHour = Number(time.split(":")[0]);
      const timeMinutes = Number(time.split(":")[1]);

      const booking = dayBookings.find((booking) => {
        const bookingHour = booking.date.getHours();
        const bookingMinutes = booking.date.getMinutes();

        return bookingHour === timeHour && bookingMinutes === timeMinutes;
      });

      if (!booking) {
        return true;
      }

      return false;
    });
  }, [date, dayBookings]);

  return (
    <Card>
      <CardContent className="p-3 w-full">
        <div className="flex gap-4 items-center w-full">
          <div className="relative min-h-[110px] min-w-[110px] max-h-[110px] max-w-[110px]">
            <Image
              className="rounded-lg"
              src={service.imageUrl}
              fill
              style={{ objectFit: "contain" }}
              alt={service.name}
            />
          </div>

          <div className="flex flex-col w-full">
            <h2 className="font-bold">{service.name}</h2>
            <p className="text-sm text-gray-400">{service.description}</p>

            <div className="flex items-center justify-between mt-3">
              <p className="text-primary text-sm font-bold">
                {Intl.NumberFormat("pt-NZ", {
                  style: "currency",
                  currency: "NZD",
                }).format(Number(service.price))}
              </p>
              <Sheet open={sheetIsOpen} onOpenChange={setSheetIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="secondary" onClick={handleBookingClick}>
                    Booking
                  </Button>
                </SheetTrigger>

                <SheetContent className="p-0 w-full sm:max-w-lg md:max-w-2xl lg:max-w-4xl flex flex-col max-h-[90vh] sm:max-h-full">
                  <SheetHeader className="text-left px-5 py-6 border-b border-solid border-secondary flex-shrink-0">
                    <SheetTitle>Make a booking</SheetTitle>
                  </SheetHeader>

                  <div className="flex-1 overflow-y-auto min-h-0">
                    <div className="py-6 px-5">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Calendar Section */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold mb-4">
                            Select Date
                          </h3>
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={handleDateClick}
                            fromDate={addDays(new Date(), 1)}
                            className="w-full"
                            classNames={{
                              months: "w-full",
                              month: "w-full space-y-4",
                              table: "w-full border-collapse",
                              head_row: "flex w-full",
                              head_cell:
                                "text-muted-foreground rounded-md font-normal text-[0.8rem] flex-1 text-center py-2",
                              row: "flex w-full mt-2",
                              cell: "flex-1 text-center text-sm p-0 relative h-12",
                              day: "w-full h-12 p-0 font-normal aria-selected:opacity-100 flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground",
                              day_selected:
                                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                              day_today: "bg-accent text-accent-foreground",
                              day_outside: "text-muted-foreground opacity-50",
                              day_disabled: "text-muted-foreground opacity-50",
                              nav_button_previous:
                                "absolute left-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                              nav_button_next:
                                "absolute right-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                              caption:
                                "flex justify-center pt-1 relative items-center text-transform: capitalize",
                            }}
                          />
                        </div>

                        {/* Time Selection Section */}
                        {date && (
                          <div className="flex-1 lg:max-w-sm">
                            <h3 className="text-lg font-semibold mb-4">
                              Select Time
                            </h3>
                            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                              {timeList.map((time) => (
                                <Button
                                  onClick={() => handleHourClick(time)}
                                  variant={hour === time ? "default" : "outline"}
                                  className="rounded-full"
                                  key={time}
                                >
                                  {time}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="py-6 px-5 border-t border-solid border-secondary pb-20 sm:pb-6">
                      <BookingInfo
                        booking={{
                          barbershop: barbershop,
                          date:
                            date && hour
                              ? setMinutes(
                                  setHours(date, Number(hour.split(":")[0])),
                                  Number(hour.split(":")[1])
                                )
                              : undefined,
                          service: service,
                        }}
                      />
                    </div>
                  </div>

                  <SheetFooter className="px-5 py-4 border-t border-solid border-secondary flex-shrink-0 bg-background">
                    <Button
                      onClick={handleBookingSubmit}
                      disabled={!hour || !date || submitIsLoading}
                      className="w-full"
                    >
                      {submitIsLoading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Confirm Booking
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceItem;
