"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Bell, Check, MailOpen, AlertCircle, TrendingUp, Package, Truck, Users, RefreshCw } from "lucide-react"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { format } from "date-fns"

// Define notification types
type NotificationType = "alert" | "update" | "shipment" | "customer" | "system";
type TabType = "all" | "unread" | NotificationType;

// Define the notification interface
interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  recipientName: string;
}

// Define the raw notification data structure from the database
interface RawNotificationData {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  recipient_id: string;
  profiles?: {
    first_name?: string;
    last_name?: string;
    email?: string;
  }
}

export default function NotificationsPage() {
  const [loading, setLoading] = useState<boolean>(true)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [activeTab, setActiveTab] = useState<TabType>("all")
  const supabase = createClientComponentClient()

  // Fetch notifications data
  const fetchNotifications = async () => {
    try {
      setLoading(true)
      // Fetch notifications from Supabase
      const { data: notificationsData, error } = await supabase
        .from('notifications')
        .select(`
          id,
          title,
          message,
          type,
          is_read,
          created_at,
          recipient_id
        `)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      console.log('Fetched notifications:', notificationsData)
      
      // Make sure we have data
      if (!notificationsData || notificationsData.length === 0) {
        console.log('No notifications found in the database')
        setNotifications([])
        return
      }
      
      // Get all unique recipient IDs
      const recipientIds = [...new Set(notificationsData.map(n => n.recipient_id))];
      
      // Fetch profiles for those recipients
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email')
        .in('id', recipientIds);
      
      if (profilesError) {
        console.error("Error fetching profiles:", profilesError);
        // If we can't fetch profiles, continue with what we have
        // This prevents profile errors from blocking notification display
      }
      
      // Create a map of profiles by ID for easy lookup
      const profilesMap: Record<string, any> = (profilesData || []).reduce((map: Record<string, any>, profile) => {
        map[profile.id] = profile;
        return map;
      }, {});
      
      // Log the problem if not finding profiles
      if (recipientIds.length > 0 && Object.keys(profilesMap).length === 0) {
        console.warn('Warning: No profiles found for recipient IDs. Check the profiles table name.');
        // Let's try 'user_profiles' instead, which is the table mentioned in the schema
        const { data: userProfilesData, error: userProfilesError } = await supabase
          .from('user_profiles')
          .select('id, name, email')
          .in('id', recipientIds);
        
        if (!userProfilesError && userProfilesData) {
          console.log('Found user profiles instead:', userProfilesData);
          // Update the profiles map with user_profiles data
          userProfilesData.forEach(profile => {
            profilesMap[profile.id] = {
              first_name: profile.name,
              email: profile.email
            };
          });
        } else {
          console.error('Error fetching user_profiles:', userProfilesError);
        }
      }
      
      // Map the data to match the Notification type
      const formattedData: Notification[] = notificationsData.map((notification) => {
        const profile = profilesMap[notification.recipient_id] || {};
        const firstName = profile.first_name || '';
        const lastName = profile.last_name || '';
        const fullName = `${firstName} ${lastName}`.trim() || 'Unknown';
        
        return {
          id: notification.id,
          title: notification.title,
          message: notification.message,
          type: notification.type as NotificationType,
          isRead: notification.is_read,
          createdAt: notification.created_at,
          recipientName: fullName
        };
      });
      
      console.log('Processed notifications:', formattedData);
      setNotifications(formattedData)
    } catch (error) {
      console.error("Error fetching notifications:", error)
      // Even if there's an error, we should still reset loading state
      setLoading(false)
    } finally {
      setLoading(false)
    }
  }

  // Initial data load
  useEffect(() => {
    fetchNotifications()
  }, [])

  // Get icon based on notification type
  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case "alert":
        return <AlertCircle className="h-5 w-5 text-red-500" />
      case "update":
        return <TrendingUp className="h-5 w-5 text-blue-500" />
      case "shipment":
        return <Truck className="h-5 w-5 text-purple-500" />
      case "customer":
        return <Users className="h-5 w-5 text-green-500" />
      case "system":
        return <Bell className="h-5 w-5 text-orange-500" />
      default:
        return <Bell className="h-5 w-5" />
    }
  }

  // Handle marking a notification as read
  const markAsRead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id)
      
      if (error) throw error
      
      // Update local state
      setNotifications(
        notifications.map((notification) =>
          notification.id === id ? { ...notification, isRead: true } : notification
        )
      )
    } catch (error) {
      console.error("Error marking notification as read:", error)
    }
  }

  // Handle marking all notifications as read
  const markAllAsRead = async () => {
    try {
      // Get IDs of all unread notifications
      const unreadIds = notifications
        .filter(n => !n.isRead)
        .map(n => n.id)
      
      if (unreadIds.length === 0) return
      
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .in('id', unreadIds)
      
      if (error) throw error
      
      // Update local state
      setNotifications(
        notifications.map((notification) => ({ ...notification, isRead: true }))
      )
    } catch (error) {
      console.error("Error marking all notifications as read:", error)
    }
  }

  // Handler for tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value as TabType);
  };

  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter((notification) => {
    if (activeTab === "all") return true
    if (activeTab === "unread") return !notification.isRead
    return notification.type === activeTab
  })

  // Count notifications by type
  const unreadCount = notifications.filter((n) => !n.isRead).length
  const alertCount = notifications.filter((n) => n.type === "alert").length
  const shipmentCount = notifications.filter((n) => n.type === "shipment").length
  const customerCount = notifications.filter((n) => n.type === "customer").length
  const updateCount = notifications.filter((n) => n.type === "update" || n.type === "system").length

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page header */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Notifications</h1>
        <p className="text-muted-foreground mt-2">View and manage all system notifications</p>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between bg-white dark:bg-slate-950 p-4 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex gap-2 mt-4 md:mt-0">
          <Button
            size="sm"
            className="gap-2 transition-all duration-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            onClick={() => fetchNotifications()}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            size="sm"
            className={`gap-2 transition-all duration-300 ${unreadCount === 0 ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed' : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white'}`}
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <Check className="h-4 w-4" />
            Mark all as read
          </Button>
        </div>
      </div>

      <Tabs 
        defaultValue="all" 
        value={activeTab} 
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="mb-0 bg-slate-50 dark:bg-slate-900 p-1 h-auto rounded-lg border border-slate-100 dark:border-slate-800">
          <TabsTrigger value="all" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex items-center gap-1.5">
            All
            <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-700 text-xs">{notifications.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="unread" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex items-center gap-1.5">
            Unread
            <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-700 text-xs">{unreadCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="alert" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex items-center gap-1.5">
            Alerts
            <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-700 text-xs">{alertCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="shipment" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex items-center gap-1.5">
            Shipments
            <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-700 text-xs">{shipmentCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="customer" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex items-center gap-1.5">
            Customers
            <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-700 text-xs">{customerCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="update" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex items-center gap-1.5">
            Updates
            <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-700 text-xs">{updateCount}</Badge>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab} className="mt-0">
          {loading ? (
            // Loading skeletons
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        <Skeleton className="h-5 w-40" />
                      </div>
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                  <div className="p-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="mt-2 h-4 w-3/4" />
                    <div className="flex justify-end mt-4">
                      <Skeleton className="h-8 w-28 rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredNotifications.length > 0 ? (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] ${!notification.isRead ? "border-l-4 border-l-primary" : ""}`}
                >
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-full bg-slate-50 dark:bg-slate-800">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <p className="text-lg font-medium">{notification.title}</p>
                        {!notification.isRead && (
                          <Badge variant="default" className="bg-blue-500 text-white ml-2 text-xs">
                            New
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(notification.createdAt), "MMM d, h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-slate-700 dark:text-slate-300">{notification.message}</p>
                    <div className="mt-4 flex justify-end">
                      {notification.recipientName !== 'Unknown' && (
                        <p className="text-xs text-muted-foreground mr-auto">
                          Recipient: {notification.recipientName}
                        </p>
                      )}
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                          onClick={() => markAsRead(notification.id)}
                        >
                          <MailOpen className="h-4 w-4" />
                          Mark as read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-[400px] flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                <Bell className="h-10 w-10 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-xl font-semibold">No notifications found</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-md">
                {activeTab === "all"
                  ? "You don't have any notifications at the moment."
                  : `You don't have any ${activeTab} notifications.`}
              </p>
              <Button 
                className="mt-6 transition-all duration-300 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
                size="sm"
                onClick={fetchNotifications}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
} 