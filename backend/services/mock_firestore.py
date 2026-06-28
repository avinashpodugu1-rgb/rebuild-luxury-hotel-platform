import uuid
import datetime
from .default_data import DEFAULT_ROOMS, DEFAULT_GUESTS, DEFAULT_BOOKINGS

class MockDocumentSnapshot:
    def __init__(self, doc_id, data):
        self.id = doc_id
        self._data = data
        self.exists = data is not None

    def to_dict(self):
        return self._data

class MockDocumentReference:
    def __init__(self, collection, doc_id):
        self.collection = collection
        self.id = doc_id

    def get(self):
        data = self.collection.store.get(self.id)
        return MockDocumentSnapshot(self.id, data)

    def set(self, data, merge=False):
        if merge and self.id in self.collection.store:
            self.collection.store[self.id].update(data)
        else:
            self.collection.store[self.id] = data
        return self

    def update(self, data):
        if self.id in self.collection.store:
            self.collection.store[self.id].update(data)
        return self

    def delete(self):
        if self.id in self.collection.store:
            del self.collection.store[self.id]

class MockCollectionReference:
    def __init__(self, name, initial_data=None):
        self.name = name
        self.store = {}
        if initial_data:
            for item in initial_data:
                item_id = item.get("id", str(uuid.uuid4()))
                self.store[item_id] = item

    def document(self, doc_id=None):
        if not doc_id:
            doc_id = str(uuid.uuid4())
        return MockDocumentReference(self, doc_id)

    def stream(self):
        for doc_id, data in self.store.items():
            yield MockDocumentSnapshot(doc_id, data)

    def get(self):
        return list(self.stream())

    def where(self, field, op, value):
        results = []
        for doc_id, data in self.store.items():
            val = data.get(field)
            if op == "==" and val == value:
                results.append(MockDocumentSnapshot(doc_id, data))
            elif op == ">=" and val is not None and val >= value:
                results.append(MockDocumentSnapshot(doc_id, data))
            elif op == "<=" and val is not None and val <= value:
                results.append(MockDocumentSnapshot(doc_id, data))
        return MockFilteredCollection(results)

class MockFilteredCollection:
    def __init__(self, snapshots):
        self.snapshots = snapshots

    def stream(self):
        return iter(self.snapshots)

    def get(self):
        return self.snapshots

class MockFirestore:
    def __init__(self):
        self.collections = {
            "rooms": MockCollectionReference("rooms", DEFAULT_ROOMS),
            "guests": MockCollectionReference("guests", DEFAULT_GUESTS),
            "bookings": MockCollectionReference("bookings", DEFAULT_BOOKINGS),
            "invoices": MockCollectionReference("invoices", []),
            "automation_logs": MockCollectionReference("automation_logs", []),
            "reviews": MockCollectionReference("reviews", [
                {
                    "id": "rev-1",
                    "guestName": "Lady Victoria Kensington",
                    "rating": 5,
                    "title": "Unrivaled Parisian Splendor",
                    "comment": "The Royal Grand Suite exceeded every expectation. The butler service was impeccable.",
                    "createdAt": "2026-03-15"
                }
            ]),
            "wishlists": MockCollectionReference("wishlists", [])
        }

    def collection(self, name):
        if name not in self.collections:
            self.collections[name] = MockCollectionReference(name, [])
        return self.collections[name]
