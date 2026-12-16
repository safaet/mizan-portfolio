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
  name: z.string().trim().min(1, siteConfig.ui.nameRequired),
  phone: z.string().trim().refine((value) => /^01[3-9]\d{8}$/.test(toEnglishDigits(value).replace(/[\s-]/g, "")), siteConfig.ui.phoneInvalid),
  ward: z.string().min(1, siteConfig.ui.wardRequired),
  message: z.string().optional(),
})
type VolunteerValues = z.infer<typeof volunteerSchema>

export function VolunteerForm() {
  const { register, handleSubmit, control, formState: { errors } } = useForm<VolunteerValues>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: { name: "", phone: "", ward: "", message: "" },
  })

  const onSubmit = (values: VolunteerValues) => {
    const message = `${siteConfig.ui.whatsappMessageHeading}\n${siteConfig.ui.volunteerName}: ${values.name}\n${siteConfig.ui.volunteerPhone}: ${values.phone}\n${siteConfig.ui.volunteerWard}: ${values.ward}${values.message?.trim() ? `\n${siteConfig.ui.volunteerMessage}: ${values.message.trim()}` : ""}`
    window.open(`https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer")
  }

  if (!siteConfig.contact.whatsapp) return null

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <div className="flex flex-col gap-2">
        <Label htmlFor="volunteer-name">{siteConfig.ui.volunteerName}</Label>
        <Input id="volunteer-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "volunteer-name-error" : undefined} {...register("name")} />
        {errors.name && <p id="volunteer-name-error" className="text-sm text-destructive" role="alert">{errors.name.message}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="volunteer-phone">{siteConfig.ui.volunteerPhone}</Label>
          <Input id="volunteer-phone" type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "volunteer-phone-error" : undefined} {...register("phone")} />
          {errors.phone && <p id="volunteer-phone-error" className="text-sm text-destructive" role="alert">{errors.phone.message}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="volunteer-ward">{siteConfig.ui.volunteerWard}</Label>
          <Controller control={control} name="ward" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="volunteer-ward" aria-invalid={!!errors.ward} aria-describedby={errors.ward ? "volunteer-ward-error" : undefined} className="h-11 w-full">
                <SelectValue placeholder={siteConfig.ui.volunteerWardPlaceholder} />
              </SelectTrigger>
              <SelectContent><SelectGroup>{siteConfig.wards.map((ward) => <SelectItem key={ward} value={ward}>{ward}</SelectItem>)}</SelectGroup></SelectContent>
            </Select>
          )} />
          {errors.ward && <p id="volunteer-ward-error" className="text-sm text-destructive" role="alert">{errors.ward.message}</p>}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="volunteer-message">{siteConfig.ui.volunteerMessage} <span className="font-normal text-muted-foreground">({siteConfig.ui.optional})</span></Label>
        <Textarea id="volunteer-message" rows={4} aria-invalid={!!errors.message} {...register("message")} />
      </div>
      <div>
        <Button type="submit" className="min-h-12 rounded-lg bg-primary px-5 text-primary-foreground hover:bg-primary-hover">{siteConfig.ui.submit}</Button>
      </div>
    </form>
  )
}
