import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

async function getSchema() {
  try {
    const response = await axios.get(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    
    const paths = response.data.paths;
    console.log("Tables available:");
    Object.keys(paths).forEach(path => {
      console.log(path);
    });

    const definitions = response.data.definitions;
    if (definitions) {
      Object.keys(definitions).forEach(tableName => {
        console.log(`\nTable: ${tableName}`);
        const props = definitions[tableName].properties;
        if (props) {
          Object.keys(props).forEach(colName => {
            console.log(`  - ${colName} (${props[colName].type})`);
          });
        }
      });
    }
  } catch (error) {
    console.error("Error fetching schema:", error.message);
    if (error.response) {
      console.error(error.response.data);
    }
  }
}

getSchema();
