"use client";

import Image from "next/image";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { MenuIcon, Home, Calendar, LogIn, LogOut, User } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import SideMenu from "./side-menu";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { Avatar, AvatarImage } from "./ui/avatar";

const Header = () => {
  const { data: session } = useSession();

  return (
    <header>
      <Card>
        <CardContent className="p-5 justify-between items-center flex flex-row">
          <Link href="/">
            <Image src="/logo.png" alt="FSW Barber" height={18} width={120} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/" className="flex items-center gap-2">
                <Home size={16} />
                Home
              </Link>
            </Button>

            {session?.user && (
              <Button variant="ghost" asChild>
                <Link href="/bookings" className="flex items-center gap-2">
                  <Calendar size={16} />
                  Bookings
                </Link>
              </Button>
            )}

            {session?.user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={session.user.image ?? ""} />
                  </Avatar>
                  <span className="text-sm font-medium">
                    {session.user.name}
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  <LogOut size={16} />
                </Button>
              </div>
            ) : (
              <Button
                variant="default"
                onClick={() => signIn("google")}
                className="flex items-center gap-2"
              >
                <LogIn size={16} />
                Login
              </Button>
            )}
          </nav>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <MenuIcon size={16} />
                </Button>
              </SheetTrigger>

              <SheetContent className="p-0">
                <SideMenu />
              </SheetContent>
            </Sheet>
          </div>
        </CardContent>
      </Card>
    </header>
  );
};

export default Header;
