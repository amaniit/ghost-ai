---
title: "Trigger custom notifications"
---

# Trigger custom notifications

Notifications are triggered in Liveblocks when a user is tagged or has an unread
comment. However, you can also render completely custom notifications with
[`triggerInboxNotification`](https://liveblocks.io/docs/api-reference/liveblocks-node#post-inbox-notifications-trigger),
useful for any purpose.

```tsx
import { Liveblocks } from "@liveblocks/node";

const liveblocks = new Liveblocks({
  // Your secret key, load it from a server-side environment variable
  secret: "sk_prod_xxxxxxxxxxxxxxxxxxxxxxxx",
});

await liveblocks.triggerInboxNotification({
  // The ID of the user that will receive the inbox notification
  userId: "steven@example.com",

  // The custom notification kind, must start with a $
  kind: "$fileUploaded",

  // Custom ID for this specific notification
  subjectId: "my-file",

  // Custom data related to the activity that you need to render the inbox notification
  activityData: {
    // Data can be a string, number, or boolean
    file: "https://example.com/my-file.zip",
    size: 256,
    success: true,
  },

  // Optional, define the room ID the notification was sent from
  roomId: "my-room-id",

  // Optional, trigger it for a specific organization
  organizationId: "acme-corp",
});
```

To type custom notifications, edit the ActivitiesData type in your config file.

```ts file="liveblocks.config.ts"
declare global {
  interface Liveblocks {
    // Custom activities data for custom notification kinds
    ActivitiesData: {
      $fileUploaded: {
        file: string;
        size: number;
        success: boolean;
      };
    };

    // Other kinds
    // ...
  }
}
```

## Render in your app

Render them in your inbox like this:

```tsx
import { useInboxNotifications } from "@liveblocks/react/suspense";
import { InboxNotification } from "@liveblocks/react-ui";

const { inboxNotifications } = useInboxNotifications();

inboxNotifications.map((inboxNotification) => (
  <InboxNotification
    inboxNotification={inboxNotification}
    kinds={{
      $fileUploaded: (props) => {
        const { file, size, success } = props.inboxNotification.activities[0].data;

        return (
          <InboxNotification.Custom
            {...props}
            title={success ? "Upload complete" : "Upload failed"}
            aside={<InboxNotification.Icon>❗</InboxNotification.Icon>}
          >
            {file} ({size} bytes)
          </InboxNotification.Custom>
        );
      },
    }}
  />
));
```

Alternatively, structure like this:

```tsx
import {
  InboxNotification,
  InboxNotificationCustomKindProps,
} from "@liveblocks/react-ui";

function FileUploadedNotification(props: InboxNotificationCustomKindProps<"$fileUploaded">) {
  const { file, size, success } = props.inboxNotification.activities[0].data;

  return (
    <InboxNotification.Custom
      {...props}
      title={success ? "Upload complete" : "Upload failed"}
      aside={<InboxNotification.Icon>❗</InboxNotification.Icon>}
    >
      {file} ({size} bytes)
    </InboxNotification.Custom>
  );
}

function Notification({ inboxNotification }) {
  return (
    <InboxNotification
      inboxNotification={inboxNotification}
      kinds={{ $fileUploaded: FileUploadedNotification }}
    />
  );
}
```

## Batching custom notifications

You can configure a custom notification kind to have batching enabled. When it’s
enabled, triggering an inbox notification activity for a specific `subjectId`,
will update the existing inbox notification instead of creating a new one.

To use this, you must first
[enable batching in the dashboard](https://liveblocks.io/docs/ready-made-features/notifications/concepts#Notification-batching).
Next, trigger a notification with the same `subjectId` as an existing
notification, and the result will be added to the `activities` array.

```ts
const options = {
  userId: "steven@example.com",
  kind: "$fileUploaded" as const,
  subjectId: "my-file",
};

await liveblocks.triggerInboxNotification({
  ...options,

  activityData: {
    file: "https://example.com/my-file.zip",
    size: 256,
    success: false,
  },
});

await liveblocks.triggerInboxNotification({
  ...options,

  activityData: {
    file: "https://example.com/my-file.zip",
    size: 256,
    success: true,
  },
});

const { data: inboxNotifications } = await liveblocks.getInboxNotifications({
  userId: "steven@example.com",
});

// {
//   id: "in_3dH7sF3...",
//   kind: "$fileUploaded",
//   activities: [
//     { data: { file: "https://example.com/my-file.zip", size: 256, success: false } },
//     { data: { file: "https://example.com/my-file.zip", size: 256, success: true } },
//   ],
//   ...
// }
console.log(inboxNotifications[0]);
```

### Rendering batched notifications

If you’re batching custom notifications, you can then render each activity
inside a single notification.

```tsx
<InboxNotification
  inboxNotification={inboxNotification}
  kinds={{
    $fileUploaded: (props) => {
      // Each batched `activityData` is added to the `activities` array
      const { activities } = props.inboxNotification;

      return (
        <InboxNotification.Custom
          {...props}
          title="File uploads"
          aside={<InboxNotification.Icon>❗</InboxNotification.Icon>}
        >
          {activities.map((activity) => (
            <div key={activity.id}>
              <div>{activity.data.file} ({activity.data.size} bytes)</div>
              <div>{activity.data.success ? "Upload complete" : "Upload failed"}</div>
            </div>
          ))}
        </InboxNotification.Custom>
      );
    },
  }}
/>
```
