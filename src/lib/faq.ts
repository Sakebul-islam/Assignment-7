// Answers follow the rules the API enforces
export type FaqItem = { q: string; a: string };

export const FAQ_GROUPS: { title: string; items: FaqItem[] }[] = [
  {
    title: "Finding a room",
    items: [
      {
        q: "Are the listings verified?",
        a: "Yes. Every property is reviewed by our team before it appears in search. If an owner changes the title or address later, the property goes back for review.",
      },
      {
        q: 'What does "seats" mean?',
        a: "Rooms are listed seat by seat. A shared room with 3 seats can host 3 people; the listing shows how many seats are taken, held for an approved applicant, and free right now.",
      },
      {
        q: "Can I apply to more than one room?",
        a: "You can have up to three pending applications at a time, one per room. As soon as you move into a room, your other open applications are withdrawn automatically.",
      },
      {
        q: "How far ahead can I choose a move-in date?",
        a: "Up to 60 days from today, and not before the date the room becomes available.",
      },
    ],
  },
  {
    title: "Approval and payment",
    items: [
      {
        q: "How does the 48-hour seat hold work?",
        a: "When an owner approves your application, one seat is reserved for you for 48 hours and the rent and deposit are locked. Pay the move-in amount within that window and the seat is yours. If the window passes, the seat is released for others.",
      },
      {
        q: "What do I pay when I move in?",
        a: "The deposit plus your first month's rent, at the price locked when you were approved. The amount is calculated for you, and you pay by card through Stripe. RoomMate Hub never sees or stores your card details.",
      },
      {
        q: "What if I cancel on the payment page?",
        a: "Nothing is charged and your seat stays held for the rest of the 48 hours, so you can pay again from your application.",
      },
      {
        q: "What happens if the seat is gone when my payment arrives?",
        a: "If the hold had already expired and someone else took the last seat, the payment is refunded automatically and you can apply elsewhere.",
      },
    ],
  },
  {
    title: "Living there and moving out",
    items: [
      {
        q: "How do I move out?",
        a: "Give notice from your dashboard with an end date at least 30 days away. The owner then ends the tenancy on that date, which frees your seat for the next person.",
      },
      {
        q: "Is there a record of what happened?",
        a: "Every application, approval, payment and notice is logged with who did it and when, so both sides can always check the history.",
      },
    ],
  },
  {
    title: "For owners",
    items: [
      {
        q: "I'm an owner. How do I start?",
        a: "Create an owner account, add your property and wait for approval. Then add rooms with their seats, rent and deposit, and start reviewing applications.",
      },
      {
        q: "Can I change the rent after someone applied?",
        a: "You can change a room's rent at any time, but applicants you have already approved keep the price that was locked at approval.",
      },
      {
        q: "Can I remove a room or property?",
        a: "Yes, as long as nobody lives there and no seat is currently held. Removed listings disappear from search but their history is kept.",
      },
    ],
  },
];

export const FAQ_ITEMS = FAQ_GROUPS.flatMap((group) => group.items);
