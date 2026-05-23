const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// simpleDBUser
// WQgFFoSI1ciiUNWI
const uri =
  "mongodb+srv://simpleDBUser:WQgFFoSI1ciiUNWI@cluster0.jd5uu0i.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("Hello, From server and database");
});

async function run() {
  try {
    await client.connect();

    const usersDB = client.db("UsersDB");
    const usersCollection = usersDB.collection("users");

    app.get("/users", async (req, res) => {
      const cursor = usersCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/users/:id",async (req, res) => {
      const id = req.params.id;
      console.log("Need user with id", id);
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.findOne(query);
      res.send(result);
    });

    // add database api's here
    app.post("/users", async (req, res) => {
      // console.log("Hitting the server", req.body);
      const newUser = req.body;
      const result = await usersCollection.insertOne(newUser);
      res.send(result);
    });

    app.patch("/users/:id", async (req, res) => {
      const id = req.params.id;
      const updatedUser = req.body;
      const query = {_id: new ObjectId(id)};
      const update = {
        $set: {
          name: updatedUser.name,
          email: updatedUser.email,
        }
      }
      const options = {};
      const result = await usersCollection.updateOne(query, update, options);
      res.send(result);
    })

    app.delete("/users/:id", async (req, res) => {
      // console.log(req.params.id);
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.deleteOne(query);
      if (result.deletedCount === 1) {
        console.log("Successfully deleted one document.");
      } else {
        console.log("No documents matched the query. Deleted 0 documents.");
      }
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } catch (err) {
    console.log(err);
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`simple crud server running on port : ${port}`);
});

// async function run() {
//     await
// }
// run().catch(console.dir);

/**
 * 1. at one user create in mongodb
 * 2. set uri with userId and password
 * 3. create a mongodb client
 * 4. add a run function to connect with database
 * 5. use try and finally inside function to connect with client
 * 6. ping the server to see server is alive
 * */
