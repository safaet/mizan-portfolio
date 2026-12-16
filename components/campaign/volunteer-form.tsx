"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { siteConfig } from "@/lib/site-config"

const toEnglishDigits = (value: string) => value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
const volunteerSchema = z.object({
  name: z.string().trim().min(1, "আপনার নাম লিখুন।"),
  phone: z.string().trim().refine((value) => /^01[3-9]\d{8}$/.test(toEnglishDigits(value).replace(/[\s-]/g, "")), "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর লিখুন।"),
  ward: z.string().min(1, "ওয়ার্ড নম্বর নির্বাচন করুন।"),
  message: z.string().optional(),
})
type VolunteerValues = z.infer<typeof volunteerSchema>

export function VolunteerForm() {
  const { register, handleSubmit, control, formState: { errors } } = useForm<VolunteerValues>({ resolver: zodResolver(volunteerSchema), defaultValues: { name: "", phone: "", ward: "", message: "" } })
  const onSubmit = (values: VolunteerValues) => {
    const text = `স্বেচ্ছাসেবক হতে চাই\nনাম: ${values.name}\nফোন: ${values.phone}\nওয়ার্ড: ${values.ward}${values.message?.trim() ? `\nবার্তা: ${values.message.trim()}` : ""}`
    window.open(`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 md:p-6">
      <div className="flex flex-col gap-2"><Label htmlFor="volunteer-name">আপনার নাম</Label><Input id="volunteer-name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />{errors.name && <p className="text-sm text-destructive" role="alert">{errors.name.message}</p>}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2"><Label htmlFor="volunteer-phone">মোবাইল নম্বর</Label><Input id="volunteer-phone" type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />{errors.phone && <p className="text-sm text-destructive" role="alert">{errors.phone.message}</p>}</div>
        <div className="flex flex-col gap-2"><Label htmlFor="volunteer-ward">ওয়ার্ড নং</Label><Controller control={control} name="ward" render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger id="volunteer-ward" aria-invalid={!!errors.ward} className="h-11 w-full"><SelectValue placeholder="বেছে নিন" /></SelectTrigger><SelectContent><SelectGroup>{siteConfig.wards.map((ward) => <SelectItem key={ward} value={ward}>{ward}</SelectItem>)}</SelectGroup></SelectContent></Select>}/>{errors.ward && <p className="text-sm text-destructive" role="alert">{errors.ward.message}</p>}</div>
      </div>
      <div className="flex flex-col gap-2"><Label htmlFor="volunteer-message">কীভাবে সাহায্য করতে চান (ঐচ্ছিক)</Label><Textarea id="volunteer-message" rows={4} aria-invalid={!!errors.message} {...register("message")} /></div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={!siteConfig.whatsappNumber} className="min-h-11 rounded-lg bg-primary px-5 text-white hover:bg-primary-hover">পাঠান</Button>
        {!siteConfig.whatsappNumber && <p className="text-sm leading-relaxed text-muted-foreground">হোয়াটসঅ্যাপ নম্বর যোগ হলে ফর্মটি চালু হবে।</p>}
      </div>
    </form>
  )
}
