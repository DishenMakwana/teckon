"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Info,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import BreadcrumbBar from "@/components/ui/BreadcrumbBar";
import { sendInquiryAction } from "@/app/actions/contact";
import type {
  FormData,
  BusinessHourDay,
  ContactLink,
  CountryCallingCodeInfo,
} from "@/types/contact";
import { COMPANY } from "@/lib/company";
import {
  getFormattedCountryList,
  getMaxPhoneLengthForCountry,
  validatePhoneInput,
} from "@/utils/countryCodes";
import type { Country } from "react-phone-number-input";

const { popularCountries, allCountries } = getFormattedCountryList();

const DAYS_OF_WEEK: BusinessHourDay[] = [
  { name: "Sunday", hours: "9:30 am – 12:30 am", index: 0 },
  { name: "Monday", hours: "9:30 am – 7:30 pm", index: 1 },
  { name: "Tuesday", hours: "9:30 am – 7:30 pm", index: 2 },
  { name: "Wednesday", hours: "9:30 am – 7:30 pm", index: 3 },
  { name: "Thursday", hours: "9:00 am – 7:30 pm", index: 4 },
  { name: "Friday", hours: "9:30 am – 7:30 pm", index: 5 },
  { name: "Saturday", hours: "9:30 am – 7:30 pm", index: 6 },
];

const getISTTime = (): Date => {
  const now: Date = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 5.5 * 3600000);
};

const checkIfOpen = (date: Date): boolean => {
  const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const currentMin = hours * 60 + minutes;

  // Crossover handling: Monday morning 12:00 AM to 12:30 AM is Sunday's late shift
  if (day === 1 && currentMin < 30) {
    return true;
  }

  // Sunday
  if (day === 0) {
    return currentMin >= 570;
  }

  // Thursday
  if (day === 4) {
    return currentMin >= 540 && currentMin <= 1170;
  }

  // Monday, Tuesday, Wednesday, Friday, Saturday
  return currentMin >= 570 && currentMin <= 1170;
};

export default function ContactClient(): React.JSX.Element {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  const [selectedIso, setSelectedIso] = useState<Country>("IN");
  const [submitCount, setSubmitCount] = useState<number>(0);

  useEffect((): (() => void) | undefined => {
    if (!submitted) return;
    const timer = setTimeout((): void => {
      setSubmitted(false);
    }, 5000);
    return (): void => clearTimeout(timer);
  }, [submitted, submitCount]);

  useEffect((): (() => void) => {
    const initTimer = setTimeout((): void => {
      setCurrentTime(getISTTime());
    }, 0);
    const timer = setInterval((): void => {
      setCurrentTime(getISTTime());
    }, 30000);
    return (): void => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const currentDayIndex = currentTime ? currentTime.getDay() : -1;
  const isOpen = currentTime ? checkIfOpen(currentTime) : false;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      fullName: "",
      email: "",
      countryCode: "+91",
      phone: "",
      city: "",
      country: "India",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data: FormData): Promise<void> => {
    setSubmitted(false);
    setSubmitError(null);
    try {
      // Combine country code and phone number for email delivery
      const combinedData: FormData = {
        ...data,
        phone: `${data.countryCode} ${data.phone}`,
      };
      const result = await sendInquiryAction(combinedData);
      if (result.success) {
        setSubmitted(true);
        setSubmitCount((c: number): number => c + 1);
        setSelectedIso("IN");
        reset({
          fullName: "",
          email: "",
          countryCode: "+91",
          phone: "",
          city: "",
          country: "India",
          subject: "",
          message: "",
        });
      } else {
        // Map technical/backend errors to user-friendly messages
        if (
          result.error === "CONFIGURATION_ERROR" ||
          result.error === "DELIVERY_ERROR" ||
          result.error === "SYSTEM_ERROR"
        ) {
          setSubmitError(
            "We couldn't process your inquiry at this time due to a temporary system error. Please try again later or contact us directly at shreejihyd4008@gmail.com / +91-63518 79842."
          );
        } else {
          setSubmitError(
            result.error || "Failed to send inquiry. Please try again."
          );
        }
      }
    } catch {
      setSubmitError(
        "An unexpected network error occurred. Please try again later or contact us directly."
      );
    }
  };

  const maxPhoneLen = getMaxPhoneLengthForCountry(selectedIso);

  return (
    <>
      {/* Hero */}
      <section
        id="contact-hero"
        className="bg-teckon-dark-blue py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10">
          <Image
            src="/images/contact-hero.webp"
            alt="A clean modern office workspace with phone, notebook, and heavy machinery blueprint"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbBar items={[{ label: "Contact Us" }]} />
          <h1 className="text-4xl sm:text-5xl font-black text-white mt-6 mb-4">
            Contact Us
          </h1>
          <p className="text-white/70 text-xl max-w-2xl">
            Get a quick quote or reach out to our technical team.
          </p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section id="contact-form" className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-12">
            {[
              {
                icon: MapPin,
                title: "Address",
                content:
                  "36-C, Gondal Rd, UDHYOGNAGAR, Bhakti Nagar, Rajkot, Gujarat 360002",
                href: COMPANY.address.mapsUrl,
              },
              {
                icon: Mail,
                title: "Email",
                content: "shreejihyd4008@gmail.com",
                href: "mailto:shreejihyd4008@gmail.com",
              },
              {
                icon: Phone,
                title: "Call Sales",
                content: "+91-63518 79842",
                href: "tel:+916351879842",
              },
              {
                icon: MessageCircle,
                title: "Alpesh Patel",
                content: "+91-94269 15578",
                href: "https://wa.me/919426915578?text=Hello%20Shreeji%20Hydraulics,%20I%20want%20to%20inquire%20about%20hydraulic%20spares",
              },
              {
                icon: MessageCircle,
                title: "J.C. Patel",
                content: "+91-94262 02945",
                href: "https://wa.me/919426202945?text=Hello%20Shreeji%20Hydraulics,%20I%20want%20to%20inquire%20about%20hydraulic%20spares",
              },
            ].map((card: ContactLink): React.JSX.Element => {
              const Icon = card.icon;
              return (
                <a
                  key={card.title}
                  href={card.href}
                  target={card.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    card.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="group bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:border-teckon-blue hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 bg-teckon-blue rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#FFBE00] transition-colors">
                      <Icon
                        size={20}
                        className="text-white group-hover:text-[#0B0F19] transition-colors"
                      />
                    </div>
                    <div className="font-bold text-[#111111] mb-1">
                      {card.title}
                    </div>
                  </div>
                  <div className="text-gray-500 text-sm mt-2">
                    {card.content}
                  </div>
                </a>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Form */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-md hover:shadow-lg transition-all duration-300">
              <h2 className="text-2xl font-black text-[#111111] mb-6">
                Send an Inquiry
              </h2>

              {submitted && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-green-700 font-semibold flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-green-600 mt-0.5" />
                  <span>
                    Thank you! Your inquiry has been submitted. We&apos;ll get
                    back to you shortly.
                  </span>
                </div>
              )}

              {submitError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-red-700 font-semibold flex items-start gap-2.5">
                  <XCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      {...register("fullName", {
                        required: "Please enter your full name",
                      })}
                      id="fullName"
                      aria-invalid={errors.fullName ? "true" : "false"}
                      aria-describedby={
                        errors.fullName ? "fullName-error" : undefined
                      }
                      className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all ${
                        errors.fullName
                          ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-gray-200 focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10"
                      }`}
                      placeholder="Your full name"
                    />
                    {errors.fullName && (
                      <p
                        id="fullName-error"
                        role="alert"
                        className="text-red-600 text-xs mt-1 font-semibold"
                      >
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      {...register("email", {
                        required: "Please enter your email address",
                        pattern: {
                          value:
                            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/i,
                          message:
                            "Please enter a valid email address (e.g. name@domain.com)",
                        },
                      })}
                      type="email"
                      id="email"
                      aria-invalid={errors.email ? "true" : "false"}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                      className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all ${
                        errors.email
                          ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-gray-200 focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10"
                      }`}
                      placeholder="your@email.com"
                    />
                    {errors.email && (
                      <p
                        id="email-error"
                        role="alert"
                        className="text-red-600 text-xs mt-1 font-semibold"
                      >
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone Number Field (Full width for spacious country code select & 10-digit input) */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedIso}
                      onChange={(
                        e: React.ChangeEvent<HTMLSelectElement>
                      ): void => {
                        const iso = e.target.value as Country;
                        const matched = allCountries.find(
                          (c: CountryCallingCodeInfo): boolean => c.iso === iso
                        );
                        if (matched) {
                          setSelectedIso(matched.iso);
                          setValue("countryCode", matched.code);
                          setValue("country", matched.name);
                          const newMaxLen = getMaxPhoneLengthForCountry(
                            matched.iso
                          );
                          const currentPhone = getValues("phone") || "";
                          if (currentPhone.length > newMaxLen) {
                            setValue("phone", currentPhone.slice(0, newMaxLen));
                          }
                          trigger("phone");
                        }
                      }}
                      className="w-32 sm:w-40 shrink-0 border border-gray-200 rounded-xl pl-3 pr-7 py-3 text-sm focus:outline-none focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10 transition-all bg-white font-medium custom-select-sm"
                    >
                      <optgroup label="Popular">
                        {popularCountries.map(
                          (c: CountryCallingCodeInfo): React.JSX.Element => (
                            <option key={`popular-${c.iso}`} value={c.iso}>
                              {c.name} ({c.code})
                            </option>
                          )
                        )}
                      </optgroup>
                      <optgroup label="All Countries">
                        {allCountries.map(
                          (c: CountryCallingCodeInfo): React.JSX.Element => (
                            <option key={`all-${c.iso}`} value={c.iso}>
                              {c.name} ({c.code})
                            </option>
                          )
                        )}
                      </optgroup>
                    </select>
                    <input
                      {...register("phone", {
                        required: "Please enter your phone number",
                        validate: (val: string): string | true =>
                          validatePhoneInput(val, selectedIso),
                      })}
                      type="tel"
                      id="phone"
                      maxLength={maxPhoneLen}
                      onInput={(
                        e: React.InputEvent<HTMLInputElement>
                      ): void => {
                        // Dynamically restrict input to selected country's max phone digits
                        e.currentTarget.value = e.currentTarget.value
                          .replace(/[^0-9]/g, "")
                          .slice(0, maxPhoneLen);
                      }}
                      aria-invalid={errors.phone ? "true" : "false"}
                      aria-describedby={
                        errors.phone ? "phone-error" : undefined
                      }
                      className={`flex-1 min-w-0 border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all ${
                        errors.phone
                          ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-gray-200 focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10"
                      }`}
                      placeholder={
                        selectedIso === "IN"
                          ? "Enter 10-digit number"
                          : `Enter ${maxPhoneLen}-digit number`
                      }
                    />
                  </div>
                  {errors.phone && (
                    <p
                      id="phone-error"
                      role="alert"
                      className="text-red-600 text-xs mt-1 font-semibold"
                    >
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                {/* City & Country Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      {...register("city")}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10 transition-all"
                      placeholder="Your city"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Country
                    </label>
                    <input
                      {...register("country")}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10 transition-all"
                      placeholder="India"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Product / Subject
                  </label>
                  <select
                    {...register("subject")}
                    className="w-full border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10 transition-all bg-white custom-select"
                  >
                    <option value="">Select product type</option>
                    <option>JCB Spares</option>
                    <option>Hitachi Parts</option>
                    <option>Terex Parts</option>
                    <option>CAT Components</option>
                    <option>Breakers & Tippers</option>
                    <option>L770 / Tata JD</option>
                    <option>Excavator Parts</option>
                    <option>Filters & Services</option>
                    <option>General Hydraulics</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    {...register("message", {
                      required:
                        "Please describe your inquiry or parts requirement",
                    })}
                    rows={5}
                    id="message"
                    aria-invalid={errors.message ? "true" : "false"}
                    aria-describedby={
                      errors.message ? "message-error" : undefined
                    }
                    className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all resize-none ${
                      errors.message
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                        : "border-gray-200 focus:border-teckon-blue focus:ring-2 focus:ring-teckon-blue/10"
                    }`}
                    placeholder="Describe the hydraulic parts you need, your equipment model, and any specific requirements..."
                  />
                  {errors.message && (
                    <p
                      id="message-error"
                      role="alert"
                      className="text-red-600 text-xs mt-1 font-semibold"
                    >
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-teckon-orange text-white font-bold py-4 rounded-xl text-lg hover:bg-teckon-orange/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? "Sending..." : "Send Inquiry"}
                </button>
              </form>
            </div>

            {/* Right Column: Map + Hours */}
            <div className="flex flex-col gap-6">
              {/* Google Maps Embed */}
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm h-80">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3691.442907409264!2d70.79357007503632!3d22.27978987969395!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3959cb00052e5469%3A0xd14f057e5cdfa24e!2sSHREEJI%20HYDRAULICS%20(TECKON)!5e0!3m2!1sen!2sin!4v1718800000000!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Teckon® Shreeji Hydraulics Location — Gondal Road, Rajkot, Gujarat"
                  className="w-full h-full border-0"
                />
              </div>

              {/* Operating Hours Card */}
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 border border-gray-100 shadow-md hover:shadow-lg transition-all duration-300 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-teckon-blue/10 flex items-center justify-center text-teckon-blue">
                      <Clock size={18} />
                    </div>
                    <span className="font-bold text-gray-800">
                      Business Hours
                    </span>
                  </div>

                  {currentTime && (
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            isOpen ? "bg-green-400" : "bg-red-400"
                          }`}
                        ></span>
                        <span
                          className={`relative inline-flex rounded-full h-2 w-2 ${
                            isOpen ? "bg-green-500" : "bg-red-500"
                          }`}
                        ></span>
                      </span>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isOpen ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {isOpen ? "Open Now" : "Closed Now"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 text-sm">
                  {DAYS_OF_WEEK.map(
                    (day: BusinessHourDay): React.JSX.Element => {
                      const isToday = currentDayIndex === day.index;
                      return (
                        <div
                          key={day.name}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all ${
                            isToday
                              ? "bg-[#FFBE00]/10 border-l-4 border-[#FFBE00] font-semibold text-[#111111]"
                              : "text-gray-500 hover:bg-gray-50"
                          }`}
                        >
                          <span
                            className={
                              isToday ? "text-[#111111]" : "text-gray-600"
                            }
                          >
                            {day.name}{" "}
                            {isToday && (
                              <span className="text-xs text-[#FFBE00] ml-1">
                                (Today)
                              </span>
                            )}
                          </span>
                          <span
                            className={
                              isToday ? "text-[#111111]" : "text-gray-500"
                            }
                          >
                            {day.hours}
                          </span>
                        </div>
                      );
                    }
                  )}
                </div>

                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200/60 rounded-lg px-3 py-2">
                  <Clock size={12} className="text-gray-400 shrink-0" />
                  <span className="text-[10px] text-gray-500 leading-relaxed">
                    All operating times are listed in India Standard Time (IST)
                  </span>
                </div>
                <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200/60 rounded-lg px-3 py-2">
                  <Info size={12} className="text-amber-500 mt-0.5 shrink-0" />
                  <span className="text-[10px] text-amber-700/80 leading-relaxed">
                    We may remain closed on Gujarat public holidays; please
                    confirm availability in advance.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
