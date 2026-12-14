
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { MobileNav } from "@/components/mobile-nav";
import { Logo } from "@/components/logo";

import { X, Menu } from "lucide-react";

import { Button, buttonVariants } from "./ui/button";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "./ui/avatar";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export function MainNav({ items, children }) {
    const { data: session, status } = useSession();

    const router = useRouter();

    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [loggedInUser, setLoggedInUser] = useState(null);

    // Redirect if refresh token expires
    useEffect(() => {
        if (session?.error === "RefreshAccessTokenError") {
            router.replace("/login");
        }
    }, [session, router]);

    // Fetch logged-in user information
    useEffect(() => {
        if (status !== "authenticated") {
            setLoggedInUser(null);
            return;
        }

        async function fetchMe() {
            try {
                const response = await fetch("/api/me");

                if (!response.ok) {
                    throw new Error("Failed to fetch user information");
                }

                const data = await response.json();
                setLoggedInUser(data);
            } catch (err) {
                console.error("User fetch error:", err);
            }
        }

        fetchMe();
    }, [status]);

    const handleLogout = async () => {
        await signOut({ callbackUrl: "/login" });
    };

    return (
        <div className="w-full">
            <div className="flex h-16 items-center justify-between px-6">

                {/* Logo and Desktop Navigation */}
                <div className="flex items-center gap-6 lg:gap-10">

                    <Link href="/" className="flex items-center">
                        <Logo />
                    </Link>

                    {items?.length ? (
                        <nav className="hidden gap-6 lg:flex">
                            {items.map((item, index) => (
                                <Link
                                    key={index}
                                    href={item.disabled ? "#" : item.href}
                                    className={cn(
                                        "group relative flex items-center text-sm font-medium text-white transition-colors hover:text-purple-100",
                                        item.disabled &&
                                            "cursor-not-allowed opacity-60"
                                    )}
                                >
                                    {item.title}

                                    <span className="pointer-events-none absolute -bottom-1 left-1/2 h-[1.5px] w-0 -translate-x-1/2 bg-purple-400 transition-all duration-300 ease-out group-hover:w-full" />
                                </Link>
                            ))}
                        </nav>
                    ) : null}

                    {/* Mobile Navigation */}
                    {showMobileMenu && items && (
                        <MobileNav items={items}>
                            {children}
                        </MobileNav>
                    )}
                </div>

                {/* Right Side Navigation */}
                <nav className="flex items-center gap-3">

                    {/* Unauthenticated User */}
                    {status === "unauthenticated" && (
                        <div className="hidden items-center gap-3 lg:flex">

                            <Link
                                href="/login"
                                className={cn(
                                    buttonVariants({ size: "sm" }),
                                    "px-4 bg-purple-600 hover:bg-purple-500 text-white border-0"
                                )}
                            >
                                Login
                            </Link>

                            {/* Register Dropdown */}
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="border-purple-800 text-purple-300 bg-transparent hover:bg-purple-950 hover:text-purple-100"
                                        />
                                    }
                                >
                                    Register
                                </DropdownMenuTrigger>

                                <DropdownMenuContent
                                    align="end"
                                    className="w-56 mt-4 bg-[#0f0720] border border-purple-950 text-purple-300"
                                >
                                    <DropdownMenuItem
                                        className="cursor-pointer hover:bg-purple-950 focus:bg-purple-950"
                                        render={
                                            <Link href="/register/student" />
                                        }
                                    >
                                        Student
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        className="cursor-pointer hover:bg-purple-950 focus:bg-purple-950"
                                        render={
                                            <Link href="/register/instructor" />
                                        }
                                    >
                                        Instructor
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    )}

                    {/* Authenticated User */}
                    {status === "authenticated" && (
                        <DropdownMenu>

                            {/* Profile Trigger */}
                            <DropdownMenuTrigger
                                render={
                                    <button
                                        type="button"
                                        aria-label="Open profile menu"
                                        className="cursor-pointer ring-2 ring-purple-800 rounded-full hover:ring-purple-500 transition-all"
                                    />
                                }
                            >
                                <Avatar>
                                    <AvatarImage
                                        src={loggedInUser?.profilePicture || ""}
                                        alt="Profile"
                                    />

                                    <AvatarFallback className="bg-purple-950 text-purple-300">
                                        CN
                                    </AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>

                            {/* Profile Dropdown Content */}
                            <DropdownMenuContent
                                align="end"
                                className="w-56 mt-4 bg-[#0f0720] border border-purple-950 text-purple-300"
                            >
                                <DropdownMenuItem
                                    className="cursor-pointer hover:bg-purple-500 focus:bg-purple-500"
                                    render={
                                        <Link href="/account" />
                                    }
                                >
                                    Profile
                                </DropdownMenuItem>

                                {loggedInUser?.role === "instructor" && (
                                    <DropdownMenuItem
                                        className="cursor-pointer hover:bg-purple-500 focus:bg-purple-500"
                                        render={
                                            <Link href="/dashboard" />
                                        }
                                    >
                                        Dashboard
                                    </DropdownMenuItem>
                                )}

                                {loggedInUser?.role === "student" && (
                                    <DropdownMenuItem
                                        className="cursor-pointer hover:bg-purple-500 focus:bg-purple-500"
                                        render={
                                            <Link href="/account/enrolled-courses" />
                                        }
                                    >
                                        My Courses
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuItem
                                    className="cursor-pointer hover:bg-purple-500 focus:bg-purple-500"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    {/* Mobile Menu Toggle */}
                    <button
                        type="button"
                        aria-label="Toggle mobile menu"
                        aria-expanded={showMobileMenu}
                        className="flex items-center space-x-2 lg:hidden text-purple-300 hover:text-purple-100"
                        onClick={() =>
                            setShowMobileMenu(!showMobileMenu)
                        }
                    >
                        {showMobileMenu ? <X /> : <Menu />}
                    </button>

                </nav>
            </div>
        </div>
    );
}
