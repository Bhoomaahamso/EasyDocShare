"use client";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";

function Page() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const fid = useSearchParams().get("f");
  if (fid === null) return null;

  const handleClick = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`/api/auth?f=${fid}`, { code });
      if (res.status === 200) router.push(`/form/${fid}`);
    } catch (error: any) {
      if (error?.response?.status === 401) {
        toast.error("Incorrect code. Please try again.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-surface p-4">
      <Card className="w-full max-w-md shadow-lg border-surface-border">
        <CardContent className="p-8 flex flex-col items-center gap-y-6">
          <Logo size="lg" />
          <div className="text-center">
            <h2 className="text-xl font-semibold text-slate-800">
              Verify Your Identity
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter the 6-digit code sent to your email
            </p>
          </div>
          <InputOTP
            maxLength={6}
            value={code}
            onChange={(value) => setCode(value)}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={1} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={3} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={4} />
            </InputOTPGroup>
            <InputOTPGroup>
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <Button
            variant="brand"
            className="w-full"
            onClick={handleClick}
            disabled={loading || code.length < 6}
          >
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
export default Page;
